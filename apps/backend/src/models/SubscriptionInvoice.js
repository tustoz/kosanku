const mongoose = require('mongoose');

const subscriptionInvoiceSchema = new mongoose.Schema(
  {
    invoice_number: { type: String, unique: true, index: true },
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subscription_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OwnerSubscription',
      required: true,
    },
    plan_id: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    billing_cycle: { type: String, enum: ['monthly', 'yearly'] },
    period_start: { type: Date },
    period_end: { type: Date },
    due_date: { type: Date },
    base_amount: { type: Number, default: 0 },
    additional_property_count: { type: Number, default: 0 },
    additional_room_count: { type: Number, default: 0 },
    additional_tenant_count: { type: Number, default: 0 },
    additional_charges: { type: Number, default: 0 },
    discount_amount: { type: Number, default: 0 },
    total_amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['unpaid', 'paid', 'overdue', 'cancelled'],
      default: 'unpaid',
    },
    paid_at: { type: Date, default: null },
    reminder_sent_count: { type: Number, default: 0 },
    last_reminder_sent_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('SubscriptionInvoice', subscriptionInvoiceSchema);
