const Package = require('../models/Package');
const PropertySettings = require('../models/PropertySettings');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const NotificationService = require('./notification.service');
const ImageKitService = require('./imagekit.service');

const create = async ({ propertyId, tenantId, roomId, data, buffer, originalname, receivedBy }) => {
  const settings = await PropertySettings.findOne({ property_id: propertyId });
  if (settings && !settings.feature_package_enabled) {
    throw { statusCode: 403, message: 'Fitur paket tidak diaktifkan untuk properti ini.', code: 'FEATURE_DISABLED' };
  }

  let photoUrl = null;
  let photoFileId = null;

  if (buffer) {
    const result = await ImageKitService.uploadFile({
      buffer,
      fileName: `package-${Date.now()}-${originalname}`,
      folder: '/kosanku/packages',
    });
    if (result.success) { photoUrl = result.url; photoFileId = result.fileId; }
  }

  const pkg = await Package.create({
    property_id: propertyId,
    tenant_id: tenantId,
    room_id: roomId,
    ...data,
    photo_url: photoUrl,
    photo_file_id: photoFileId,
    received_by: receivedBy,
    arrived_at: new Date(),
  });

  const tenant = await Tenant.findById(tenantId);
  if (tenant && tenant.user_id) {
    const tenantUser = await User.findById(tenant.user_id);
    if (tenantUser && tenantUser.fcm_token) {
      await NotificationService.sendAndSave({
        userId: tenant.user_id,
        type: 'package_arrived',
        titleId: '📦 Ada Paket Untuk Anda!',
        titleEn: '📦 A Package Has Arrived!',
        bodyId: 'Paket atas nama Anda telah tiba di kost. Segera ambil di bagian keamanan.',
        bodyEn: 'A package addressed to you has arrived at the kost. Please pick it up at reception.',
        data: { package_id: pkg._id.toString(), action: 'open_package' },
        channel: 'fcm',
        fcmToken: tenantUser.fcm_token,
      });
      await Package.findByIdAndUpdate(pkg._id, { notification_sent: true });
    }
  }

  return pkg;
};

const list = async ({ propertyId, tenantId, status, page, limit, skip, sort }) => {
  const query = { is_deleted: false };
  if (propertyId) query.property_id = propertyId;
  if (tenantId) query.tenant_id = tenantId;
  if (status) query.status = status;

  const [data, total] = await Promise.all([
    Package.find(query).sort(sort).skip(skip).limit(limit)
      .populate('tenant_id', 'full_name room_id')
      .populate('room_id', 'room_number'),
    Package.countDocuments(query),
  ]);
  return { data, total };
};

const findById = async (id) => Package.findOne({ _id: id, is_deleted: false })
  .populate('tenant_id', 'full_name')
  .populate('room_id', 'room_number');

const updateStatus = async (id, updates) => Package.findByIdAndUpdate(id, updates, { new: true });

const markPickedUp = async (id) => Package.findByIdAndUpdate(id, { status: 'picked_up', picked_up_at: new Date() }, { new: true });

module.exports = { create, list, findById, updateStatus, markPickedUp };
