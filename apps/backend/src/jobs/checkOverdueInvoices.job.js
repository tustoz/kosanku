const cron = require('node-cron');
const Invoice = require('../models/Invoice');
const logger = require('../utils/logger');

const checkOverdueInvoicesJob = () => {
  // 09:00 WIB = 02:00 UTC
  cron.schedule('0 2 * * *', async () => {
    logger.info('[CRON] checkOverdueInvoices started');
    try {
      const result = await Invoice.updateMany(
        { status: 'sent', due_date: { $lt: new Date() }, is_deleted: false },
        { status: 'overdue' }
      );
      logger.info(`[CRON] Marked ${result.modifiedCount} invoice(s) as overdue`);
    } catch (err) {
      logger.error('[CRON] checkOverdueInvoices error:', err.message);
    }
  });
};

module.exports = checkOverdueInvoicesJob;
