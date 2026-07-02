const cron = require('node-cron');
const RefreshToken = require('../models/RefreshToken');
const PasswordResetToken = require('../models/PasswordResetToken');
const logger = require('../utils/logger');

const cleanupExpiredTokensJob = () => {
  // 02:00 WIB = 19:00 UTC sebelumnya
  cron.schedule('0 19 * * *', async () => {
    logger.info('[CRON] cleanupExpiredTokens started');
    try {
      const [refreshResult, resetResult] = await Promise.all([
        RefreshToken.deleteMany({ expires_at: { $lt: new Date() } }),
        PasswordResetToken.deleteMany({ expires_at: { $lt: new Date() } }),
      ]);
      logger.info(`[CRON] Deleted ${refreshResult.deletedCount} refresh tokens, ${resetResult.deletedCount} reset tokens`);
    } catch (err) {
      logger.error('[CRON] cleanupExpiredTokens error:', err.message);
    }
  });
};

module.exports = cleanupExpiredTokensJob;
