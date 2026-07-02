const cron = require('node-cron');
const Invoice = require('../models/Invoice');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const NotificationService = require('../services/notification.service');
const { startOfDay, endOfDay, formatCurrencyID, formatDateID } = require('../utils/dateHelper');
const logger = require('../utils/logger');

const sendInvoiceReminderJob = () => {
  // 08:00 WIB = 01:00 UTC
  cron.schedule('0 1 * * *', async () => {
    logger.info('[CRON] sendInvoiceReminder started');
    try {
      const today = new Date();
      const invoices = await Invoice.find({
        status: { $in: ['sent', 'overdue'] },
        due_date: { $lte: endOfDay(today) },
        is_deleted: false,
      }).populate('tenant_id').populate('room_id', 'room_number').populate('owner_id', 'full_name email phone fcm_token');

      for (const invoice of invoices) {
        try {
          const tenant = invoice.tenant_id;
          if (tenant && tenant.user_id) {
            const user = await User.findById(tenant.user_id).select('fcm_token phone language_preference');
            if (user) {
              await NotificationService.sendAndSave({
                userId: tenant.user_id,
                type: 'invoice_reminder',
                titleId: '⚠️ Tagihan Jatuh Tempo',
                titleEn: '⚠️ Invoice Due',
                bodyId: `Invoice ${invoice.invoice_number} sebesar ${formatCurrencyID(invoice.amount)} jatuh tempo hari ini. Segera lakukan pembayaran.`,
                bodyEn: `Invoice ${invoice.invoice_number} of ${formatCurrencyID(invoice.amount)} is due today. Please make payment.`,
                data: { invoice_id: invoice._id.toString(), action: 'open_invoice' },
                channel: 'both',
                fcmToken: user.fcm_token,
                phone: user.phone || tenant.phone,
              });
            }
          }
          await Invoice.findByIdAndUpdate(invoice._id, { $inc: { reminder_sent_count: 1 }, last_reminder_sent_at: new Date() });
        } catch (invErr) {
          logger.error(`[CRON] Reminder error for invoice ${invoice._id}: ${invErr.message}`);
        }
      }
    } catch (err) {
      logger.error('[CRON] sendInvoiceReminder error:', err.message);
    }
    logger.info('[CRON] sendInvoiceReminder completed');
  });
};

module.exports = sendInvoiceReminderJob;
