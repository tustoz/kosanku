const { admin } = require('../config/firebase');
const logger = require('../utils/logger');

const sendFCM = async ({ fcmToken, title, body, data = {} }) => {
  if (!fcmToken) return { success: false, error: 'No FCM token' };

  const message = {
    token: fcmToken,
    notification: { title, body },
    data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
    android: {
      priority: 'high',
      notification: { sound: 'default', channelId: 'kost_notifications' },
    },
    apns: {
      payload: { aps: { sound: 'default', badge: 1 } },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    return { success: true, messageId: response };
  } catch (err) {
    logger.error('FCM send error:', err.message);
    return { success: false, error: err.message };
  }
};

const sendMulticast = async ({ fcmTokens, title, body, data = {} }) => {
  if (!fcmTokens || fcmTokens.length === 0) return { success: false, error: 'No tokens' };

  const message = {
    tokens: fcmTokens,
    notification: { title, body },
    data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
    android: {
      priority: 'high',
      notification: { sound: 'default', channelId: 'kost_notifications' },
    },
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    return { success: true, successCount: response.successCount, failureCount: response.failureCount };
  } catch (err) {
    logger.error('FCM multicast error:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { sendFCM, sendMulticast };
