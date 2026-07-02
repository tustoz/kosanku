const cron = require('node-cron');
const OwnerSubscription = require('../models/OwnerSubscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const SubscriptionInvoice = require('../models/SubscriptionInvoice');
const { calculateSubscriptionBilling } = require('../utils/calculateBilling');
const { generateSubscriptionInvoiceNumber } = require('../utils/generateInvoiceNumber');
const { addDays, startOfDay, endOfDay } = require('../utils/dateHelper');
const NotificationService = require('../services/notification.service');
const logger = require('../utils/logger');

const checkSubscriptionDueJob = () => {
  // 09:30 WIB = 02:30 UTC
  cron.schedule('30 2 * * *', async () => {
    logger.info('[CRON] checkSubscriptionDue started');
    try {
      const today = new Date();
      const threedays = addDays(today, 3);

      const subscriptions = await OwnerSubscription.find({
        status: 'active',
        current_period_end: { $gte: startOfDay(today), $lte: endOfDay(threedays) },
      }).populate('plan_id').populate('owner_id', 'full_name email phone fcm_token');

      for (const sub of subscriptions) {
        try {
          const exists = await SubscriptionInvoice.findOne({
            subscription_id: sub._id,
            period_end: sub.current_period_end,
          });
          if (exists) continue;

          const [propCount, roomCount, tenantCount] = await Promise.all([
            Property.countDocuments({ owner_id: sub.owner_id, is_deleted: false }),
            Room.countDocuments({ owner_id: sub.owner_id, is_deleted: false }),
            Tenant.countDocuments({ owner_id: sub.owner_id, status: 'active', is_deleted: false }),
          ]);

          const billing = calculateSubscriptionBilling(sub.plan_id, { current_property_count: propCount, current_room_count: roomCount, current_tenant_count: tenantCount }, sub.billing_cycle);
          const invoiceNumber = await generateSubscriptionInvoiceNumber();

          const invoice = await SubscriptionInvoice.create({
            invoice_number: invoiceNumber,
            owner_id: sub.owner_id._id,
            subscription_id: sub._id,
            plan_id: sub.plan_id._id,
            billing_cycle: sub.billing_cycle,
            period_start: sub.current_period_start,
            period_end: sub.current_period_end,
            due_date: addDays(new Date(), 3),
            ...billing,
          });

          await NotificationService.sendToUser(
            sub.owner_id._id,
            'subscription_reminder',
            '🔔 Tagihan Langganan Aplika',
            '🔔 Kosanku Subscription Invoice',
            `Tagihan langganan Anda sebesar Rp ${billing.total_amount.toLocaleString('id-ID')} jatuh tempo pada ${sub.current_period_end.toLocaleDateString('id-ID')}.`,
            `Your subscription invoice of Rp ${billing.total_amount.toLocaleString()} is due on ${sub.current_period_end.toLocaleDateString()}.`,
            { subscription_invoice_id: invoice._id.toString(), action: 'open_subscription' },
            'both'
          );

          logger.info(`[CRON] Subscription invoice generated: ${invoiceNumber} for owner ${sub.owner_id._id}`);
        } catch (subErr) {
          logger.error(`[CRON] Subscription due error for ${sub._id}: ${subErr.message}`);
        }
      }
    } catch (err) {
      logger.error('[CRON] checkSubscriptionDue error:', err.message);
    }
    logger.info('[CRON] checkSubscriptionDue completed');
  });
};

module.exports = checkSubscriptionDueJob;
