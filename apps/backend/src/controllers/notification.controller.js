const NotificationService = require('../services/notification.service');
const Broadcast = require('../models/Broadcast');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const { success, paginated } = require('../utils/apiResponse');
const getPagination = require('../utils/paginationHelper');

const list = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { data, total } = await NotificationService.getForUser(req.user.id, pagination);
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await NotificationService.markRead(req.params.id, req.user.id);
    return success(res, notification);
  } catch (err) { next(err); }
};

const markAllRead = async (req, res, next) => {
  try {
    await NotificationService.markAllRead(req.user.id);
    return success(res, null, 200);
  } catch (err) { next(err); }
};

const sendBroadcast = async (req, res, next) => {
  try {
    const { title, message, channel, property_id, target_type, target_ids } = req.body;

    const broadcast = await Broadcast.create({
      owner_id: req.user.id,
      property_id: property_id || null,
      title,
      message,
      channel: channel || 'both',
      target_type: target_type || 'all_tenants',
      target_ids: target_ids || [],
    });

    const query = { is_deleted: false, status: 'active' };
    if (property_id) query.property_id = property_id;

    const tenants = await Tenant.find(query).select('user_id phone email full_name');
    let sentCount = 0;

    for (const tenant of tenants) {
      if (tenant.user_id) {
        const user = await User.findById(tenant.user_id).select('fcm_token phone language_preference');
        if (user) {
          await NotificationService.sendAndSave({
            userId: tenant.user_id,
            type: 'broadcast',
            titleId: title,
            titleEn: title,
            bodyId: message,
            bodyEn: message,
            data: { broadcast_id: broadcast._id.toString(), action: 'open_notification' },
            channel: channel || 'both',
            fcmToken: user.fcm_token,
            phone: user.phone || tenant.phone,
          });
          sentCount++;
        }
      }
    }

    await Broadcast.findByIdAndUpdate(broadcast._id, { status: 'sent', sent_count: sentCount, sent_at: new Date() });
    return success(res, { broadcast, sent_count: sentCount }, 201);
  } catch (err) { next(err); }
};

const listBroadcasts = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const query = { owner_id: req.user.id };
    const [data, total] = await Promise.all([
      Broadcast.find(query).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      Broadcast.countDocuments(query),
    ]);
    return paginated(res, data, pagination.page, pagination.limit, total);
  } catch (err) { next(err); }
};

module.exports = { list, markRead, markAllRead, sendBroadcast, listBroadcasts };
