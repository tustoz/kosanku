const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const MidtransService = require('./midtrans.service');
const InvoiceService = require('./invoice.service');
const NotificationService = require('./notification.service');
const AuditLogService = require('./auditLog.service');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const { formatCurrencyID } = require('../utils/dateHelper');

const initiateQris = async ({ invoiceId, requestingUserId }) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, is_deleted: false })
    .populate('tenant_id', 'full_name phone email')
    .populate('room_id', 'room_number');

  if (!invoice) throw { statusCode: 404, message: 'Invoice tidak ditemukan.', code: 'NOT_FOUND' };
  if (invoice.status === 'paid') throw { statusCode: 422, message: 'Invoice sudah lunas.', code: 'ALREADY_PAID' };
  if (!['sent', 'overdue'].includes(invoice.status)) {
    throw { statusCode: 422, message: 'Invoice tidak dalam status yang dapat dibayar.', code: 'INVALID_STATUS' };
  }

  const owner = await User.findById(invoice.owner_id).select('full_name email phone');
  const orderId = invoice.invoice_number;

  const result = await MidtransService.createQrisTransaction({
    orderId,
    amount: invoice.amount,
    customerDetails: {
      first_name: invoice.tenant_id.full_name,
      email: invoice.tenant_id.email || '',
      phone: invoice.tenant_id.phone || '',
    },
    itemDetails: [
      {
        id: 'RENT',
        name: `Sewa Kamar ${invoice.room_id.room_number}`,
        price: invoice.amount,
        quantity: 1,
      },
    ],
  });

  if (!result.success) throw { statusCode: 500, message: 'Gagal membuat transaksi Midtrans.', code: 'MIDTRANS_ERROR' };

  const payment = await Payment.create({
    invoice_id: invoiceId,
    tenant_id: invoice.tenant_id._id,
    property_id: invoice.property_id,
    owner_id: invoice.owner_id,
    amount: invoice.amount,
    method: 'qris',
    status: 'pending',
    midtrans_order_id: orderId,
    midtrans_redirect_url: result.redirect_url,
  });

  await Invoice.findByIdAndUpdate(invoiceId, { midtrans_order_id: orderId });

  return { payment, redirect_url: result.redirect_url, token: result.token };
};

const handleWebhook = async (notification) => {
  if (!MidtransService.isValidWebhook(notification)) {
    throw { statusCode: 400, message: 'Invalid webhook signature', code: 'INVALID_SIGNATURE' };
  }

  const orderId = notification.order_id;
  const transactionStatus = notification.transaction_status;

  const payment = await Payment.findOne({ midtrans_order_id: orderId });
  if (!payment) return;

  if (payment.status === 'success') return;

  const rawResponse = notification;

  if (['settlement', 'capture'].includes(transactionStatus)) {
    await Payment.findByIdAndUpdate(payment._id, {
      status: 'success',
      midtrans_transaction_id: notification.transaction_id,
      midtrans_payment_type: notification.payment_type,
      midtrans_raw_response: rawResponse,
    });

    const invoice = await InvoiceService.markPaid(payment.invoice_id, 'qris');

    const tenant = await Tenant.findById(payment.tenant_id).populate('room_id', 'room_number').populate('property_id', 'name');
    const tenantUser = await User.findOne({ email: tenant.email });
    const owner = await User.findById(payment.owner_id);

    if (tenantUser) {
      NotificationService.sendAndSave({
        userId: tenantUser._id,
        type: 'payment_success',
        titleId: '✅ Pembayaran Berhasil',
        titleEn: '✅ Payment Successful',
        bodyId: `Pembayaran Anda sebesar ${formatCurrencyID(payment.amount)} untuk invoice ${invoice.invoice_number} telah dikonfirmasi.`,
        bodyEn: `Your payment of ${formatCurrencyID(payment.amount)} for invoice ${invoice.invoice_number} has been confirmed.`,
        data: { invoice_id: invoice._id.toString(), payment_id: payment._id.toString(), action: 'open_invoice' },
        channel: 'fcm',
        fcmToken: tenantUser.fcm_token,
        phone: tenantUser.phone,
      });
    }

    if (owner) {
      NotificationService.sendAndSave({
        userId: owner._id,
        type: 'payment_success',
        titleId: '💰 Pembayaran Diterima',
        titleEn: '💰 Payment Received',
        bodyId: `Pembayaran diterima dari ${tenant.full_name} — Kamar ${tenant.room_id.room_number} — ${formatCurrencyID(payment.amount)}`,
        bodyEn: `Payment received from ${tenant.full_name} — Room ${tenant.room_id.room_number} — ${formatCurrencyID(payment.amount)}`,
        data: { invoice_id: invoice._id.toString(), action: 'open_invoice' },
        channel: 'whatsapp',
        phone: owner.phone,
      });
    }
  } else if (transactionStatus === 'expire') {
    await Payment.findByIdAndUpdate(payment._id, { status: 'expired', midtrans_raw_response: rawResponse });
  } else if (['deny', 'cancel', 'failure'].includes(transactionStatus)) {
    await Payment.findByIdAndUpdate(payment._id, { status: 'failed', midtrans_raw_response: rawResponse });
  }
};

const manualConfirm = async ({ invoiceId, method, notes, confirmedBy, req }) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, is_deleted: false });
  if (!invoice) throw { statusCode: 404, message: 'Invoice tidak ditemukan.', code: 'NOT_FOUND' };
  if (invoice.status === 'paid') throw { statusCode: 422, message: 'Invoice sudah lunas.', code: 'ALREADY_PAID' };

  const payment = await Payment.create({
    invoice_id: invoiceId,
    tenant_id: invoice.tenant_id,
    property_id: invoice.property_id,
    owner_id: invoice.owner_id,
    amount: invoice.amount,
    method,
    status: 'success',
    confirmed_by: confirmedBy,
    confirmed_at: new Date(),
    notes,
  });

  await InvoiceService.markPaid(invoiceId, method, confirmedBy);

  await AuditLogService.log({
    actorId: confirmedBy,
    actorRole: 'owner',
    action: 'payment:manual_confirm',
    resourceType: 'invoice',
    resourceId: invoiceId,
    req,
  });

  return payment;
};

const sendInvoiceWhatsApp = async (invoiceId) => {
  const WhatsAppService = require('./whatsapp.service');
  const invoice = await InvoiceService.findById(invoiceId);
  if (!invoice) return { success: false, error: 'Invoice not found' };

  const tenant = invoice.tenant_id;
  const room   = invoice.room_id;
  const property = invoice.property_id;
  const phone  = tenant?.phone;
  if (!phone) return { success: false, error: 'No phone' };

  let redirectUrl = null;
  const existing = await Payment.findOne({
    invoice_id: invoice._id,
    status: 'pending',
    method: 'qris',
    midtrans_redirect_url: { $ne: null },
  });

  if (existing?.midtrans_redirect_url) {
    redirectUrl = existing.midtrans_redirect_url;
  } else {
    const orderId = `${invoice.invoice_number}-${Date.now()}`;
    const snap = await MidtransService.createQrisTransaction({
      orderId,
      amount: invoice.amount,
      customerDetails: { first_name: tenant.full_name, email: tenant.email || '', phone },
      itemDetails: [{ id: 'RENT', name: `Sewa Kamar ${room?.room_number ?? '-'}`, price: invoice.amount, quantity: 1 }],
    });
    if (snap.success) {
      redirectUrl = snap.redirect_url;
      await Payment.create({
        invoice_id: invoice._id,
        tenant_id: tenant._id,
        property_id: invoice.property_id,
        owner_id: invoice.owner_id,
        amount: invoice.amount,
        method: 'qris',
        status: 'pending',
        midtrans_order_id: orderId,
        midtrans_redirect_url: redirectUrl,
      });
      await Invoice.findByIdAndUpdate(invoice._id, { midtrans_order_id: orderId });
    }
  }

  const due = invoice.due_date
    ? new Date(invoice.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : '-';

  const paymentLine = redirectUrl ? `\n🔗 Link Bayar  : ${redirectUrl}` : '';
  const message =
    `Halo ${tenant.full_name},\n\n` +
    `Berikut detail tagihan sewa Anda:\n` +
    `🏠 Properti : ${property?.name ?? '-'}\n` +
    `🚪 Kamar    : ${room?.room_number ?? '-'}\n` +
    `📋 Invoice  : ${invoice.invoice_number}\n` +
    `💰 Jumlah   : ${formatCurrencyID(invoice.amount)}\n` +
    `📅 Jatuh Tempo: ${due}` +
    paymentLine +
    `\n\nScan QR di bawah atau klik link untuk membayar. Terima kasih! 🙏`;

  const qrImageUrl = redirectUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=350x350&margin=10&data=${encodeURIComponent(redirectUrl)}`
    : null;

  return WhatsAppService.sendWhatsApp({ phone, message, mediaUrl: qrImageUrl });
};

module.exports = { initiateQris, handleWebhook, manualConfirm, sendInvoiceWhatsApp };
