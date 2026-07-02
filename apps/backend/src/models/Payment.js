const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    invoice_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      index: true,
    },
    tenant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['qris', 'cash', 'transfer'], required: true },
    status: {
      type: String,
      enum: ['pending', 'success', 'failed', 'expired'],
      default: 'pending',
    },
    midtrans_order_id: { type: String, default: null },
    midtrans_redirect_url: { type: String, default: null },
    midtrans_transaction_id: { type: String, default: null },
    midtrans_payment_type: { type: String, default: null },
    midtrans_raw_response: { type: mongoose.Schema.Types.Mixed, default: null },
    confirmed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    confirmed_at: { type: Date, default: null },
    notes: { type: String, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Payment', paymentSchema);
