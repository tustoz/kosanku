const cron = require('node-cron');
const SubscriptionInvoice = require('../models/SubscriptionInvoice');
const OwnerSubscription = require('../models/OwnerSubscription');
const User = require('../models/User');
const { addDays } = require('../utils/dateHelper');
const NotificationService = require('../services/notification.service');
const logger = require('../utils/logger');

const suspendOverdueOwnersJob = () => {
  // 10:00 WIB = 03:00 UTC
  cron.schedule('0 3 * * *', async () => {
    logger.info('[CRON] suspendOverdueOwners started');
    try {
      const graceCutoff = addDays(new Date(), -3);

      const overdueInvoices = await SubscriptionInvoice.find({
        status: 'unpaid',
        due_date: { $lte: graceCutoff },
      });

      for (const invoice of overdueInvoices) {
        try {
          const owner = await User.findById(invoice.owner_id).select('full_name phone fcm_token is_suspended');
          if (!owner || owner.is_suspended) continue;

          await User.findByIdAndUpdate(invoice.owner_id, {
            is_suspended: true,
            suspended_at: new Date(),
            suspension_reason: 'Tagihan subscription belum dibayar.',
          });

          await OwnerSubscription.findOneAndUpdate(
            { owner_id: invoice.owner_id },
            { status: 'suspended', suspended_at: new Date() }
          );

          await SubscriptionInvoice.findByIdAndUpdate(invoice._id, { status: 'overdue' });

          await NotificationService.sendToUser(
            invoice.owner_id,
            'subscription_suspended',
            '🔴 Akun Disuspend',
            '🔴 Account Suspended',
            `Akun Anda disuspend karena tagihan langganan belum dibayar. Segera lakukan pembayaran untuk mengaktifkan kembali.`,
            `Your account has been suspended due to an unpaid subscription invoice. Please make payment to reactivate.`,
            { action: 'open_subscription' },
            'both'
          );

          logger.info(`[CRON] Owner suspended: ${invoice.owner_id}`);
        } catch (ownerErr) {
          logger.error(`[CRON] Suspend error for ${invoice.owner_id}: ${ownerErr.message}`);
        }
      }
    } catch (err) {
      logger.error('[CRON] suspendOverdueOwners error:', err.message);
    }
    logger.info('[CRON] suspendOverdueOwners completed');
  });
};

module.exports = suspendOverdueOwnersJob;
