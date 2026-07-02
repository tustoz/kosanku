const mongoose = require('mongoose');

const checkinCheckoutSchema = new mongoose.Schema(
  {
    tenant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    type: { type: String, enum: ['checkin', 'checkout'], required: true },
    date: { type: Date, required: true },
    notes: { type: String, default: null },
    settlement_status: {
      type: String,
      enum: ['clear', 'pending', 'waived'],
      default: null,
    },
    unsettled_invoice_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' }],
    deposit_returned: { type: Number, default: null },
    deposit_return_notes: { type: String, default: null },
    processed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('CheckinCheckout', checkinCheckoutSchema);
