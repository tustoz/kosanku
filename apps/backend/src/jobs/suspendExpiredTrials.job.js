const cron = require('node-cron');
const OwnerSubscription = require('../models/OwnerSubscription');
const User = require('../models/User');
const NotificationService = require('../services/notification.service');
const logger = require('../utils/logger');

// Suspend owner yang masa trial 7 harinya sudah berakhir tanpa berlangganan.
const suspendExpiredTrialsJob = () => {
  // 10:05 WIB = 03:05 UTC (sesudah job suspend tagihan nunggak)
  cron.schedule('5 3 * * *', async () => {
    logger.info('[CRON] suspendExpiredTrials started');
    try {
      const now = new Date();

      const expiredTrials = await OwnerSubscription.find({
        status: 'trial',
        trial_ends_at: { $lte: now },
      });

      for (const sub of expiredTrials) {
        try {
          const owner = await User.findById(sub.owner_id).select('is_suspended');
          if (!owner) continue;

          await OwnerSubscription.findByIdAndUpdate(sub._id, { status: 'expired', suspended_at: now });

          if (!owner.is_suspended) {
            await User.findByIdAndUpdate(sub.owner_id, {
              is_suspended: true,
              suspended_at: now,
              suspension_reason: 'Masa trial 7 hari telah berakhir. Silakan berlangganan untuk mengaktifkan kembali.',
            });

            await NotificationService.sendToUser(
              sub.owner_id,
              'subscription_suspended',
              '🔴 Masa Trial Berakhir',
              '🔴 Trial Period Ended',
              'Masa trial 7 hari Anda telah berakhir. Silakan pilih paket dan berlangganan untuk mengaktifkan kembali akun Anda.',
              'Your 7-day trial has ended. Please choose a plan and subscribe to reactivate your account.',
              { action: 'open_subscription' },
              'both'
            );
          }

          logger.info(`[CRON] Trial expired & owner suspended: ${sub.owner_id}`);
        } catch (subErr) {
          logger.error(`[CRON] suspendExpiredTrials error for ${sub.owner_id}: ${subErr.message}`);
        }
      }
    } catch (err) {
      logger.error('[CRON] suspendExpiredTrials error:', err.message);
    }
    logger.info('[CRON] suspendExpiredTrials completed');
  });
};

module.exports = suspendExpiredTrialsJob;
