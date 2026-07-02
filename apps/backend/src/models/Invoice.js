const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoice_number: { type: String, unique: true, index: true },
    tenant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    period_start: { type: Date, required: true },
    period_end: { type: Date, required: true },
    due_date: { type: Date, required: true, index: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
      default: 'draft',
      index: true,
    },
    payment_method: {
      type: String,
      enum: ['qris', 'cash', 'transfer'],
      default: null,
    },
    midtrans_order_id: { type: String, default: null },
    midtrans_transaction_id: { type: String, default: null },
    paid_at: { type: Date, default: null },
    confirmed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    notes: { type: String, default: null },
    reminder_sent_count: { type: Number, default: 0 },
    last_reminder_sent_at: { type: Date, default: null },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
