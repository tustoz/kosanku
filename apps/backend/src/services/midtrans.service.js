const { snap, coreApi } = require('../config/midtrans');
const crypto = require('crypto');
const env = require('../config/env');
const logger = require('../utils/logger');

const createQrisTransaction = async ({ orderId, amount, customerDetails, itemDetails }) => {
  try {
    const parameter = {
      transaction_details: { order_id: orderId, gross_amount: amount },
      customer_details: customerDetails,
      item_details: itemDetails,
      enabled_payments: ['qris'],
      expiry: { duration: 1, unit: 'days' },
    };
    const response = await snap.createTransaction(parameter);
    return { success: true, token: response.token, redirect_url: response.redirect_url };
  } catch (err) {
    logger.error('Midtrans create transaction error:', err.message);
    return { success: false, error: err.message };
  }
};

const verifyWebhookSignature = (orderId, statusCode, grossAmount, serverKey) => {
  const hash = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');
  return hash;
};

const isValidWebhook = (notification) => {
  const expected = verifyWebhookSignature(
    notification.order_id,
    notification.status_code,
    notification.gross_amount,
    env.MIDTRANS_SERVER_KEY
  );
  return expected === notification.signature_key;
};

module.exports = { createQrisTransaction, isValidWebhook };
