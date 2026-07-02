const mongoose = require('mongoose');

const subscriptionPaymentSchema = new mongoose.Schema(
  {
    subscription_invoice_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionInvoice',
      required: true,
    },
    owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['qris'], required: true, default: 'qris' },
    status: {
      type: String,
      enum: ['pending', 'success', 'failed', 'expired'],
      default: 'pending',
    },
    midtrans_order_id: { type: String, default: null },
    midtrans_transaction_id: { type: String, default: null },
    midtrans_raw_response: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('SubscriptionPayment', subscriptionPaymentSchema);
