const SubscriptionPlan = require('../models/SubscriptionPlan');
const OwnerSubscription = require('../models/OwnerSubscription');
const SubscriptionInvoice = require('../models/SubscriptionInvoice');
const SubscriptionPayment = require('../models/SubscriptionPayment');
const User = require('../models/User');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const { calculateSubscriptionBilling } = require('../utils/calculateBilling');
const { generateSubscriptionInvoiceNumber } = require('../utils/generateInvoiceNumber');
const { addDays, addMonths, addYears } = require('../utils/dateHelper');
const MidtransService = require('./midtrans.service');
const NotificationService = require('./notification.service');
const { assertPlanFitsUsage } = require('./quota.service');
const logger = require('../utils/logger');

const TRIAL_DAYS = 7;

// Hitung pemakaian aktual owner (properti/kamar/penghuni aktif) untuk perhitungan tagihan.
const getUsageCounts = async (ownerId) => {
  const [current_property_count, current_room_count, current_tenant_count] = await Promise.all([
    Property.countDocuments({ owner_id: ownerId, is_deleted: false }),
    Room.countDocuments({ owner_id: ownerId, is_deleted: false }),
    Tenant.countDocuments({ owner_id: ownerId, status: 'active', is_deleted: false }),
  ]);
  return { current_property_count, current_room_count, current_tenant_count };
};

// Buat invoice langganan baru untuk satu owner + subscription, lalu kembalikan dokumennya.
const createSubscriptionInvoice = async ({ ownerId, sub, plan, billingCycle }) => {
  const usage = await getUsageCounts(ownerId);
  const billing = calculateSubscriptionBilling(plan, usage, billingCycle);
  const invoiceNumber = await generateSubscriptionInvoiceNumber();

  const periodStart = new Date();
  const periodEnd = billingCycle === 'yearly' ? addYears(periodStart, 1) : addMonths(periodStart, 1);

  return SubscriptionInvoice.create({
    invoice_number: invoiceNumber,
    owner_id: ownerId,
    subscription_id: sub._id,
    plan_id: plan._id,
    billing_cycle: billingCycle,
    period_start: periodStart,
    period_end: periodEnd,
    due_date: addDays(new Date(), 3),
    ...billing,
  });
};

// Buat transaksi QRIS Midtrans untuk sebuah invoice langganan. Idempoten: kalau sudah ada
// SubscriptionPayment pending, kembalikan transaksi baru tetap aman karena order_id = nomor invoice.
const chargeInvoice = async (subInvoice) => {
  if (subInvoice.status !== 'unpaid') {
    throw { statusCode: 422, message: 'Invoice sudah dibayar atau tidak dapat ditagih.', code: 'INVALID_INVOICE_STATUS' };
  }

  const owner = await User.findById(subInvoice.owner_id).select('full_name email phone');
  const plan = await SubscriptionPlan.findById(subInvoice.plan_id);

  const result = await MidtransService.createQrisTransaction({
    orderId: subInvoice.invoice_number,
    amount: subInvoice.total_amount,
    customerDetails: { first_name: owner.full_name, email: owner.email, phone: owner.phone },
    itemDetails: [{ id: 'SUBSCRIPTION', name: `Langganan Kosanku — ${plan?.name || 'Plan'}`, price: subInvoice.total_amount, quantity: 1 }],
  });

  if (!result.success) throw { statusCode: 500, message: 'Gagal membuat transaksi pembayaran.', code: 'MIDTRANS_ERROR' };

  await SubscriptionPayment.findOneAndUpdate(
    { subscription_invoice_id: subInvoice._id, status: 'pending' },
    {
      subscription_invoice_id: subInvoice._id,
      owner_id: subInvoice.owner_id,
      amount: subInvoice.total_amount,
      method: 'qris',
      status: 'pending',
      midtrans_order_id: subInvoice.invoice_number,
    },
    { upsert: true, new: true }
  );

  return { redirect_url: result.redirect_url, token: result.token };
};

const listPlans = async (includeInactive = false) =>
  SubscriptionPlan.find(includeInactive ? {} : { is_active: true }).sort({ base_price_monthly: 1 });

const createPlan = async (data) => SubscriptionPlan.create(data);

const updatePlan = async (id, data) =>
  SubscriptionPlan.findByIdAndUpdate(id, data, { new: true });

const deletePlan = async (id) => {
  const inUse = await OwnerSubscription.countDocuments({ plan_id: id });
  if (inUse > 0) {
    throw {
      statusCode: 422,
      message: 'Paket sedang digunakan oleh owner. Nonaktifkan paket saja (set tidak aktif) daripada menghapus.',
      code: 'PLAN_IN_USE',
    };
  }
  const deleted = await SubscriptionPlan.findByIdAndDelete(id);
  if (!deleted) throw { statusCode: 404, message: 'Paket tidak ditemukan.', code: 'PLAN_NOT_FOUND' };
  return deleted;
};

const getOwnerSubscription = async (ownerId) => {
  const sub = await OwnerSubscription.findOne({ owner_id: ownerId }).populate('plan_id').lean();
  if (!sub) return null;

  // Invoice yang masih harus dibayar (untuk tombol "Bayar Sekarang" di mobile/web).
  const pendingInvoice = await SubscriptionInvoice.findOne({
    owner_id: ownerId,
    status: { $in: ['unpaid', 'overdue'] },
  }).sort({ created_at: -1 }).lean();

  // Hitung pemakaian aktual (properti/kamar/penghuni) secara real-time. Field
  // current_*_count pada dokumen tidak disinkronkan, jadi selalu pakai hitungan ini.
  const usage = await getUsageCounts(ownerId);

  const now = new Date();
  const trialDaysLeft = sub.status === 'trial' && sub.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(sub.trial_ends_at) - now) / (1000 * 60 * 60 * 24)))
    : null;

  return {
    ...sub,
    ...usage,
    pending_invoice: pendingInvoice || null,
    trial_days_left: trialDaysLeft,
  };
};

const listSubscriptions = async ({ page, limit, skip, sort }) => {
  const [data, total] = await Promise.all([
    OwnerSubscription.find().sort(sort).skip(skip).limit(limit).populate('owner_id', 'full_name email').populate('plan_id', 'name'),
    OwnerSubscription.countDocuments(),
  ]);
  return { data, total };
};

const getOwnerSubById = async (ownerId) =>
  SubscriptionInvoice.find({ owner_id: ownerId }).sort({ created_at: -1 }).limit(12);

const initiatePayment = async ({ subscriptionInvoiceId, ownerId }) => {
  const subInvoice = await SubscriptionInvoice.findOne({ _id: subscriptionInvoiceId, owner_id: ownerId });
  if (!subInvoice) throw { statusCode: 404, message: 'Invoice subscription tidak ditemukan.', code: 'NOT_FOUND' };

  const { redirect_url, token } = await chargeInvoice(subInvoice);
  return { invoice: subInvoice, redirect_url, token };
};

// === Trial otomatis untuk owner baru ===
const createTrialSubscription = async (ownerId) => {
  const existing = await OwnerSubscription.findOne({ owner_id: ownerId });
  if (existing) return existing;

  const defaultPlan = await SubscriptionPlan.findOne({ is_active: true }).sort({ base_price_monthly: 1 });
  const now = new Date();
  const trialEnd = addDays(now, TRIAL_DAYS);

  return OwnerSubscription.create({
    owner_id: ownerId,
    plan_id: defaultPlan ? defaultPlan._id : null,
    billing_cycle: 'monthly',
    status: 'trial',
    current_period_start: now,
    current_period_end: trialEnd,
    trial_ends_at: trialEnd,
  });
};

// === Owner berlangganan dari mobile: pilih plan + siklus, buat invoice, tagih QRIS ===
const subscribeOwner = async ({ ownerId, planId, billingCycle }) => {
  const plan = await SubscriptionPlan.findOne({ _id: planId, is_active: true });
  if (!plan) throw { statusCode: 404, message: 'Paket langganan tidak ditemukan.', code: 'PLAN_NOT_FOUND' };

  // Tolak jika paket non-overage tak muat dengan pemakaian saat ini.
  await assertPlanFitsUsage(ownerId, plan);

  let sub = await OwnerSubscription.findOne({ owner_id: ownerId });
  if (!sub) {
    const now = new Date();
    sub = await OwnerSubscription.create({
      owner_id: ownerId,
      plan_id: plan._id,
      billing_cycle: billingCycle,
      status: 'trial',
      current_period_start: now,
      current_period_end: now,
    });
  } else {
    sub = await OwnerSubscription.findByIdAndUpdate(sub._id, { plan_id: plan._id, billing_cycle: billingCycle }, { new: true });
  }

  // Pakai ulang invoice unpaid yang ada bila plan & siklus sama (hindari dobel tagihan).
  let invoice = await SubscriptionInvoice.findOne({
    owner_id: ownerId, status: 'unpaid', plan_id: plan._id, billing_cycle: billingCycle,
  });
  if (!invoice) {
    invoice = await createSubscriptionInvoice({ ownerId, sub, plan, billingCycle });
  }

  const { redirect_url, token } = await chargeInvoice(invoice);
  return { invoice, redirect_url, token };
};

// === Super Admin membuat & menagih invoice langganan owner dari web ===
const generateInvoiceForOwner = async ({ ownerId, planId, billingCycle }) => {
  const owner = await User.findOne({ _id: ownerId, role: 'owner', is_deleted: false });
  if (!owner) throw { statusCode: 404, message: 'Owner tidak ditemukan.', code: 'OWNER_NOT_FOUND' };

  let sub = await OwnerSubscription.findOne({ owner_id: ownerId });
  const resolvedBillingCycle = billingCycle || sub?.billing_cycle || 'monthly';

  // Tentukan plan: dari argumen, atau plan yang sedang dipakai owner.
  const planIdToUse = planId || sub?.plan_id;
  const plan = planIdToUse ? await SubscriptionPlan.findById(planIdToUse) : await SubscriptionPlan.findOne({ is_active: true }).sort({ base_price_monthly: 1 });
  if (!plan) throw { statusCode: 422, message: 'Tidak ada paket langganan aktif. Buat paket terlebih dahulu.', code: 'NO_PLAN' };

  // Tolak jika paket non-overage tak muat dengan pemakaian owner saat ini.
  await assertPlanFitsUsage(ownerId, plan);

  if (!sub) {
    const now = new Date();
    sub = await OwnerSubscription.create({
      owner_id: ownerId, plan_id: plan._id, billing_cycle: resolvedBillingCycle,
      status: 'trial', current_period_start: now, current_period_end: now,
    });
  } else {
    sub = await OwnerSubscription.findByIdAndUpdate(sub._id, { plan_id: plan._id, billing_cycle: resolvedBillingCycle }, { new: true });
  }

  let invoice = await SubscriptionInvoice.findOne({
    owner_id: ownerId, status: 'unpaid', plan_id: plan._id, billing_cycle: resolvedBillingCycle,
  });
  if (!invoice) {
    invoice = await createSubscriptionInvoice({ ownerId, sub, plan, billingCycle: resolvedBillingCycle });
  }

  const { redirect_url, token } = await chargeInvoice(invoice);

  await NotificationService.sendToUser(
    ownerId,
    'subscription_reminder',
    '🔔 Tagihan Langganan Kosanku',
    '🔔 Kosanku Subscription Invoice',
    `Tagihan langganan Anda sebesar Rp ${invoice.total_amount.toLocaleString('id-ID')} telah dibuat. Silakan bayar melalui QRIS.`,
    `Your subscription invoice of Rp ${invoice.total_amount.toLocaleString()} has been created. Please pay via QRIS.`,
    { subscription_invoice_id: invoice._id.toString(), action: 'open_subscription' },
    'both'
  );

  return { invoice, redirect_url, token };
};

// === Super Admin mengubah langganan owner SECARA LANGSUNG tanpa menagih ===
// Memungkinkan SA mengganti paket, siklus, status, dan masa berlaku tanpa membuat invoice/QRIS.
const setOwnerSubscription = async ({ ownerId, planId, billingCycle, status, currentPeriodEnd }) => {
  const owner = await User.findOne({ _id: ownerId, role: 'owner', is_deleted: false });
  if (!owner) throw { statusCode: 404, message: 'Owner tidak ditemukan.', code: 'OWNER_NOT_FOUND' };

  const update = {};

  if (planId !== undefined) {
    if (planId) {
      const plan = await SubscriptionPlan.findById(planId);
      if (!plan) throw { statusCode: 404, message: 'Paket langganan tidak ditemukan.', code: 'PLAN_NOT_FOUND' };
      // Tolak jika paket non-overage tak muat dengan pemakaian owner saat ini.
      await assertPlanFitsUsage(ownerId, plan);
      update.plan_id = plan._id;
    } else {
      update.plan_id = null;
    }
  }
  if (billingCycle) update.billing_cycle = billingCycle;
  if (status) update.status = status;
  if (currentPeriodEnd) update.current_period_end = new Date(currentPeriodEnd);

  let sub = await OwnerSubscription.findOne({ owner_id: ownerId });
  const effectiveCycle = billingCycle || sub?.billing_cycle || 'monthly';

  // Penyesuaian otomatis berdasarkan status yang dipilih.
  if (status === 'active') {
    update.suspended_at = null;
    update.grace_period_end = null;
    // Bila masa berlaku belum diberikan / sudah lewat, perpanjang satu siklus dari sekarang.
    const periodValid = currentPeriodEnd || (sub?.current_period_end && new Date(sub.current_period_end) > new Date());
    if (!periodValid) {
      const start = new Date();
      update.current_period_start = start;
      update.current_period_end = effectiveCycle === 'yearly' ? addYears(start, 1) : addMonths(start, 1);
    }
  } else if (status === 'suspended') {
    update.suspended_at = new Date();
  } else if (status === 'trial') {
    const start = new Date();
    const end = currentPeriodEnd ? new Date(currentPeriodEnd) : addDays(start, TRIAL_DAYS);
    update.current_period_start = start;
    update.current_period_end = end;
    update.trial_ends_at = end;
    update.suspended_at = null;
  }

  if (!sub) {
    const now = new Date();
    sub = await OwnerSubscription.create({
      owner_id: ownerId,
      plan_id: update.plan_id ?? null,
      billing_cycle: update.billing_cycle || 'monthly',
      status: update.status || 'active',
      current_period_start: update.current_period_start || now,
      current_period_end: update.current_period_end || addMonths(now, 1),
      trial_ends_at: update.trial_ends_at || null,
      suspended_at: update.suspended_at || null,
    });
  } else {
    sub = await OwnerSubscription.findByIdAndUpdate(sub._id, update, { new: true });
  }

  // Sinkronkan flag suspend pada akun User sesuai status langganan.
  if (status === 'suspended') {
    await User.findByIdAndUpdate(ownerId, {
      is_suspended: true, suspended_at: new Date(), suspension_reason: 'Langganan disuspend oleh admin.',
    });
  } else if (status === 'active' || status === 'trial') {
    await User.findByIdAndUpdate(ownerId, { is_suspended: false, suspended_at: null, suspension_reason: null });
  }

  return OwnerSubscription.findById(sub._id).populate('plan_id');
};

const handleWebhook = async (notification) => {
  const orderId = notification.order_id;
  const transactionStatus = notification.transaction_status;

  const payment = await SubscriptionPayment.findOne({ midtrans_order_id: orderId });
  if (!payment || payment.status === 'success') return;

  if (['settlement', 'capture'].includes(transactionStatus)) {
    await SubscriptionPayment.findByIdAndUpdate(payment._id, {
      status: 'success',
      midtrans_transaction_id: notification.transaction_id,
      midtrans_raw_response: notification,
    });

    const subInvoice = await SubscriptionInvoice.findByIdAndUpdate(
      payment.subscription_invoice_id,
      { status: 'paid', paid_at: new Date() },
      { new: true }
    );

    const sub = await OwnerSubscription.findOne({ owner_id: payment.owner_id });
    if (!sub) {
      logger.error(`[WEBHOOK] OwnerSubscription tidak ditemukan untuk owner ${payment.owner_id}`);
      return;
    }
    const newStart = new Date();
    const newEnd = sub.billing_cycle === 'yearly' ? addYears(newStart, 1) : addMonths(newStart, 1);

    await OwnerSubscription.findByIdAndUpdate(sub._id, {
      status: 'active',
      current_period_start: newStart,
      current_period_end: newEnd,
      grace_period_end: null,
      suspended_at: null,
    });

    await User.findByIdAndUpdate(payment.owner_id, { is_suspended: false, suspended_at: null, suspension_reason: null });

    const owner = await User.findById(payment.owner_id);
    NotificationService.sendToUser(
      payment.owner_id,
      'subscription_reminder',
      '✅ Akun Anda Aktif Kembali!',
      '✅ Your Account is Active Again!',
      `Pembayaran tagihan langganan telah dikonfirmasi. Akun Anda aktif hingga ${newEnd.toLocaleDateString('id-ID')}.`,
      `Your subscription payment has been confirmed. Account active until ${newEnd.toLocaleDateString()}.`,
      { action: 'open_subscription' },
      'both'
    );
  } else if (transactionStatus === 'expire') {
    await SubscriptionPayment.findByIdAndUpdate(payment._id, { status: 'expired', midtrans_raw_response: notification });
  } else if (['deny', 'cancel', 'failure'].includes(transactionStatus)) {
    await SubscriptionPayment.findByIdAndUpdate(payment._id, { status: 'failed', midtrans_raw_response: notification });
  }
};

const suspendOwner = async (ownerId, actorId) => {
  await OwnerSubscription.findOneAndUpdate({ owner_id: ownerId }, { status: 'suspended', suspended_at: new Date() });
  return User.findByIdAndUpdate(ownerId, {
    is_suspended: true,
    suspended_at: new Date(),
    suspension_reason: 'Tagihan subscription belum dibayar.',
  }, { new: true });
};

const activateOwner = async (ownerId) => {
  await OwnerSubscription.findOneAndUpdate({ owner_id: ownerId }, { status: 'active', suspended_at: null, grace_period_end: null });
  return User.findByIdAndUpdate(ownerId, { is_suspended: false, suspended_at: null, suspension_reason: null }, { new: true });
};

module.exports = {
  listPlans, createPlan, updatePlan, deletePlan,
  getOwnerSubscription, listSubscriptions, getOwnerSubById,
  initiatePayment, handleWebhook,
  createTrialSubscription, subscribeOwner, generateInvoiceForOwner,
  setOwnerSubscription,
  suspendOwner, activateOwner,
};
