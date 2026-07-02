const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const Deposit = require('../models/Deposit');
const CheckinCheckout = require('../models/CheckinCheckout');
const TenantDocument = require('../models/TenantDocument');
const Blacklist = require('../models/Blacklist');
const PropertySettings = require('../models/PropertySettings');
const ImageKitService = require('./imagekit.service');
const { generateForTenant, recalcSharingInvoices } = require('./invoice.service');
const NotificationService = require('./notification.service');
const { enforceQuota } = require('./quota.service');
const { dateHelper } = require('../utils/dateHelper');

const checkin = async ({ ownerId, propertyId, roomId, data, depositData, createdBy }) => {
  const room = await Room.findOne({ _id: roomId, is_deleted: false });
  if (!room) throw { statusCode: 404, message: 'Kamar tidak ditemukan.', code: 'NOT_FOUND' };
  if (room.current_occupants >= room.capacity) {
    throw { statusCode: 422, message: 'Kamar sudah penuh.', code: 'ROOM_FULL' };
  }

  await enforceQuota(ownerId, 'tenant');

  const blacklist = await Blacklist.findOne({ owner_id: ownerId, nik: data.nik, is_active: true });

  const tenant = await Tenant.create({
    owner_id: ownerId,
    property_id: propertyId,
    room_id: roomId,
    ...data,
    status: 'active',
  });

  await CheckinCheckout.create({
    tenant_id: tenant._id,
    room_id: roomId,
    property_id: propertyId,
    type: 'checkin',
    date: data.checkin_date,
    processed_by: createdBy,
  });

  const newOccupants = room.current_occupants + 1;
  const newStatus = newOccupants >= room.capacity ? 'full' : 'occupied';
  await Room.findByIdAndUpdate(roomId, { current_occupants: newOccupants, status: newStatus });

  // Recalculate unpaid invoices of existing tenants in this sharing room
  if (room.is_sharing && newOccupants > 1) {
    await recalcSharingInvoices(room, newOccupants);
  }

  if (depositData && depositData.amount > 0) {
    await Deposit.create({
      tenant_id: tenant._id,
      property_id: propertyId,
      room_id: roomId,
      amount: depositData.amount,
      payment_method: depositData.payment_method,
      paid_at: depositData.paid_at || new Date(),
      processed_by: createdBy,
    });
  }

  const invoice = await generateForTenant(tenant, room, newOccupants);

  // Kirim invoice ke WhatsApp tenant (fire-and-forget, tidak blok response)
  if (invoice?._id && tenant.phone) {
    require('./payment.service').sendInvoiceWhatsApp(invoice._id.toString())
      .catch((err) => require('../utils/logger').error('Auto WA invoice error:', err.message));
  }

  return { tenant, blacklistWarning: !!blacklist };
};

const checkout = async ({ tenantId, ownerId, checkoutData, processedBy }) => {
  const tenant = await Tenant.findOne({ _id: tenantId, owner_id: ownerId, is_deleted: false });
  if (!tenant) throw { statusCode: 404, message: 'Penghuni tidak ditemukan.', code: 'NOT_FOUND' };

  await Tenant.findByIdAndUpdate(tenantId, {
    status: 'checked_out',
    checkout_date: checkoutData.checkout_date,
  });

  await CheckinCheckout.create({
    tenant_id: tenantId,
    room_id: tenant.room_id,
    property_id: tenant.property_id,
    type: 'checkout',
    date: checkoutData.checkout_date,
    notes: checkoutData.notes,
    settlement_status: checkoutData.settlement_status,
    unsettled_invoice_ids: checkoutData.unsettled_invoice_ids || [],
    deposit_returned: checkoutData.deposit_returned,
    deposit_return_notes: checkoutData.deposit_return_notes,
    processed_by: processedBy,
  });

  const room = await Room.findById(tenant.room_id);
  if (room) {
    const newOccupants = Math.max(0, room.current_occupants - 1);
    const newStatus = newOccupants === 0 ? 'available' : (newOccupants >= room.capacity ? 'full' : 'occupied');
    await Room.findByIdAndUpdate(tenant.room_id, { current_occupants: newOccupants, status: newStatus });
  }

  if (checkoutData.deposit_returned !== undefined) {
    await Deposit.findOneAndUpdate(
      { tenant_id: tenantId, status: 'held' },
      {
        status: checkoutData.deposit_returned > 0 ? 'returned' : 'forfeited',
        returned_amount: checkoutData.deposit_returned,
        returned_at: new Date(),
        return_notes: checkoutData.deposit_return_notes,
        processed_by: processedBy,
      }
    );
  }

  const settings = await PropertySettings.findOne({ property_id: tenant.property_id });
  if (settings && settings.feature_review_enabled) {
    const tenantUser = await require('../models/User').findOne({ email: tenant.email });
    if (tenantUser && tenantUser.fcm_token) {
      NotificationService.sendAndSave({
        userId: tenantUser._id,
        type: 'review_request',
        titleId: '⭐ Bagaimana Pengalaman Anda?',
        titleEn: '⭐ How was your stay?',
        bodyId: `Terima kasih sudah tinggal di kost kami. Berikan penilaian Anda!`,
        bodyEn: `Thank you for staying with us. Please leave a review!`,
        data: { room_id: tenant.room_id.toString(), tenant_id: tenantId.toString(), action: 'open_review_form' },
        channel: 'fcm',
        fcmToken: tenantUser.fcm_token,
      });
    }
  }

  return tenant;
};

const list = async ({ ownerId, propertyId, roomId, status, page, limit, skip, sort, search }) => {
  const query = { is_deleted: false };
  if (ownerId) query.owner_id = ownerId;
  if (propertyId) query.property_id = propertyId;
  if (roomId) query.room_id = roomId;
  if (status) query.status = status;
  if (search) query.$or = [{ full_name: new RegExp(search, 'i') }, { phone: new RegExp(search, 'i') }, { nik: new RegExp(search, 'i') }];

  const [data, total] = await Promise.all([
    Tenant.find(query).sort(sort).skip(skip).limit(limit).populate('room_id', 'room_number').populate('property_id', 'name'),
    Tenant.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Tenant.findOne({ _id: id, is_deleted: false })
  .populate('room_id', 'room_number price payment_scheme')
  .populate('property_id', 'name address');

const update = async (id, updates) => Tenant.findByIdAndUpdate(id, updates, { new: true });

const softDelete = async (id) => Tenant.findByIdAndUpdate(id, { is_deleted: true, deleted_at: new Date() });

const blacklist = async ({ tenantId, ownerId, reason, notes, blacklistedBy }) => {
  const tenant = await Tenant.findOne({ _id: tenantId, owner_id: ownerId, is_deleted: false });
  if (!tenant) throw { statusCode: 404, message: 'Penghuni tidak ditemukan.', code: 'NOT_FOUND' };

  await Tenant.findByIdAndUpdate(tenantId, {
    is_blacklisted: true,
    status: 'blacklisted',
    blacklist_reason: reason,
    blacklisted_at: new Date(),
    blacklisted_by: blacklistedBy,
  });

  return Blacklist.create({
    owner_id: ownerId,
    tenant_id: tenantId,
    nik: tenant.nik,
    reason,
    notes,
    blacklisted_at: new Date(),
    blacklisted_by: blacklistedBy,
  });
};

const removeBlacklist = async ({ tenantId, ownerId }) => {
  await Tenant.findByIdAndUpdate(tenantId, { is_blacklisted: false, status: 'active' });
  return Blacklist.findOneAndUpdate(
    { tenant_id: tenantId, owner_id: ownerId, is_active: true },
    { is_active: false }
  );
};

const getDocuments = async (tenantId) =>
  TenantDocument.find({ tenant_id: tenantId, is_deleted: false }).sort({ created_at: -1 });

const uploadDocument = async ({ tenantId, type, buffer, originalname, uploadedBy }) => {
  const result = await ImageKitService.uploadFile({
    buffer,
    fileName: `tenant-${tenantId}-${Date.now()}-${originalname}`,
    folder: '/kosanku/tenants',
  });
  if (!result.success) throw { statusCode: 500, message: 'Gagal mengunggah dokumen.', code: 'UPLOAD_FAILED' };

  return TenantDocument.create({
    tenant_id: tenantId,
    type: ['ktp_photo', 'tenant_photo', 'other'].includes(type) ? type : 'other',
    url: result.url,
    file_id: result.fileId,
    uploaded_by: uploadedBy,
  });
};

const deleteDocument = async (tenantId, docId) => {
  const doc = await TenantDocument.findOne({ _id: docId, tenant_id: tenantId, is_deleted: false });
  if (!doc) throw { statusCode: 404, message: 'Dokumen tidak ditemukan.', code: 'NOT_FOUND' };
  await ImageKitService.deleteFile(doc.file_id);
  return TenantDocument.findByIdAndUpdate(docId, { is_deleted: true, deleted_at: new Date() });
};

module.exports = {
  checkin, checkout, list, findById, update, softDelete, blacklist, removeBlacklist,
  getDocuments, uploadDocument, deleteDocument,
};
