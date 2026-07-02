const mongoose = require('mongoose');

const depositSchema = new mongoose.Schema(
  {
    tenant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['held', 'returned', 'forfeited'],
      default: 'held',
    },
    paid_at: { type: Date, required: true },
    payment_method: { type: String, enum: ['qris', 'cash', 'transfer'], required: true },
    returned_amount: { type: Number, default: null },
    returned_at: { type: Date, default: null },
    return_notes: { type: String, default: null },
    processed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Deposit', depositSchema);
