const Notification = require('../models/Notification');
const User = require('../models/User');
const FCMService = require('./fcm.service');
const WhatsAppService = require('./whatsapp.service');
const logger = require('../utils/logger');

const sendAndSave = async ({
  userId,
  type,
  titleId,
  titleEn,
  bodyId,
  bodyEn,
  data = null,
  channel = 'both',
  fcmToken = null,
  phone = null,
  pdfBuffer = null,
}) => {
  const notification = await Notification.create({
    user_id: userId,
    type,
    title_id: titleId,
    title_en: titleEn,
    body_id: bodyId,
    body_en: bodyEn,
    data,
    channel,
    sent_at: new Date(),
  });

  if ((channel === 'fcm' || channel === 'both') && fcmToken) {
    FCMService.sendFCM({ fcmToken, title: titleId, body: bodyId, data: data || {} }).catch((e) =>
      logger.error('FCM error:', e)
    );
  }

  if ((channel === 'whatsapp' || channel === 'both') && phone) {
    WhatsAppService.sendWhatsApp({ phone, message: bodyId, pdfBuffer }).catch((e) =>
      logger.error('WA error:', e)
    );
  }

  return notification;
};

const sendToUser = async (userId, type, titleId, titleEn, bodyId, bodyEn, data, channel) => {
  const user = await User.findById(userId).select('fcm_token phone language_preference');
  if (!user) return;
  return sendAndSave({
    userId,
    type,
    titleId,
    titleEn,
    bodyId,
    bodyEn,
    data,
    channel,
    fcmToken: user.fcm_token,
    phone: user.phone,
  });
};

const getForUser = async (userId, { page, limit, skip, sort }) => {
  const [data, total] = await Promise.all([
    Notification.find({ user_id: userId }).sort(sort).skip(skip).limit(limit),
    Notification.countDocuments({ user_id: userId }),
  ]);
  return { data, total };
};

const markRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, user_id: userId },
    { is_read: true, read_at: new Date() },
    { new: true }
  );
};

const markAllRead = async (userId) => {
  return Notification.updateMany(
    { user_id: userId, is_read: false },
    { is_read: true, read_at: new Date() }
  );
};

module.exports = { sendAndSave, sendToUser, getForUser, markRead, markAllRead };
