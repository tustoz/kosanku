const mongoose = require('mongoose');

const ownerSubscriptionSchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionPlan',
      default: null,
    },
    billing_cycle: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    status: {
      type: String,
      enum: ['trial', 'active', 'suspended', 'expired', 'cancelled'],
      default: 'trial',
    },
    current_period_start: { type: Date, required: true },
    current_period_end: { type: Date, required: true },
    trial_ends_at: { type: Date, default: null },
    grace_period_end: { type: Date, default: null },
    suspended_at: { type: Date, default: null },
    auto_renew: { type: Boolean, default: true },
    current_property_count: { type: Number, default: 0 },
    current_room_count: { type: Number, default: 0 },
    current_tenant_count: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('OwnerSubscription', ownerSubscriptionSchema);
