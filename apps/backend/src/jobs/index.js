const generateInvoicesJob = require('./generateInvoices.job');
const sendInvoiceReminderJob = require('./sendInvoiceReminder.job');
const checkOverdueInvoicesJob = require('./checkOverdueInvoices.job');
const checkSubscriptionDueJob = require('./checkSubscriptionDue.job');
const suspendOverdueOwnersJob = require('./suspendOverdueOwners.job');
const suspendExpiredTrialsJob = require('./suspendExpiredTrials.job');
const cleanupExpiredTokensJob = require('./cleanupExpiredTokens.job');
const logger = require('../utils/logger');

const initJobs = () => {
  logger.info('Initializing cron jobs...');
  generateInvoicesJob();
  sendInvoiceReminderJob();
  checkOverdueInvoicesJob();
  checkSubscriptionDueJob();
  suspendOverdueOwnersJob();
  suspendExpiredTrialsJob();
  cleanupExpiredTokensJob();
  logger.info('All cron jobs initialized.');
};

module.exports = initJobs;
