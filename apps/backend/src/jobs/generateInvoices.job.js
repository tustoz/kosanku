const cron = require('node-cron');
const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const Invoice = require('../models/Invoice');
const InvoiceService = require('../services/invoice.service');
const NotificationService = require('../services/notification.service');
const User = require('../models/User');
const { addDays } = require('../utils/dateHelper');
const logger = require('../utils/logger');

const generateInvoicesJob = () => {
  // Setiap hari pukul 00:01 WIB (UTC+7 = 17:01 UTC sebelumnya)
  cron.schedule('1 17 * * *', async () => {
    logger.info('[CRON] generateInvoices started');
    try {
      const tenants = await Tenant.find({ status: 'active', is_deleted: false });

      for (const tenant of tenants) {
        try {
          const room = await Room.findById(tenant.room_id);
          if (!room) continue;

          const { period_end } = InvoiceService.calculateNextPeriod(tenant.checkin_date, room.payment_scheme);
          const daysBeforeDue = 3;
          const generateDate = addDays(period_end, -daysBeforeDue);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          generateDate.setHours(0, 0, 0, 0);

          if (today >= generateDate) {
            const exists = await Invoice.findOne({
              tenant_id: tenant._id,
              period_end: period_end,
              is_deleted: false,
            });
            if (!exists) {
              const invoice = await InvoiceService.generateForTenant(tenant, room);
              logger.info(`[CRON] Invoice generated: ${invoice.invoice_number} for tenant ${tenant.full_name}`);

              if (tenant.user_id) {
                const user = await User.findById(tenant.user_id).select('fcm_token phone language_preference');
                if (user) {
                  await NotificationService.sendAndSave({
                    userId: tenant.user_id,
                    type: 'invoice_reminder',
                    titleId: 'Tagihan Sewa Baru',
                    titleEn: 'New Rent Invoice',
                    bodyId: `Tagihan sewa Anda telah diterbitkan. Total: Rp ${room.price.toLocaleString('id-ID')}. Jatuh tempo: ${period_end.toLocaleDateString('id-ID')}.`,
                    bodyEn: `Your rent invoice has been issued. Total: Rp ${room.price.toLocaleString('id-ID')}. Due: ${period_end.toLocaleDateString()}.`,
                    data: { invoice_id: invoice._id.toString(), action: 'open_invoice' },
                    channel: 'both',
                    fcmToken: user.fcm_token,
                    phone: user.phone || tenant.phone,
                  });
                }
              }
            }
          }
        } catch (tenantErr) {
          logger.error(`[CRON] Error processing tenant ${tenant._id}: ${tenantErr.message}`);
        }
      }
    } catch (err) {
      logger.error('[CRON] generateInvoices error:', err.message);
    }
    logger.info('[CRON] generateInvoices completed');
  });
};

module.exports = generateInvoicesJob;
