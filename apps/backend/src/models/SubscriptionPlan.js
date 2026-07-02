const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    base_price_monthly: { type: Number, required: true },
    price_per_property: { type: Number, required: true },
    price_per_room: { type: Number, required: true },
    price_per_tenant: { type: Number, required: true },
    base_property_quota: { type: Number, default: 1 },
    base_room_quota: { type: Number, default: 10 },
    base_tenant_quota: { type: Number, default: 15 },
    yearly_discount_percent: { type: Number, default: 20 },
    // Jika false, owner diblokir & diminta upgrade saat kuota penuh (mis. paket Free).
    // Jika true, kelebihan kuota diizinkan dan ditagih sebagai biaya tambahan (overage).
    allow_overage: { type: Boolean, default: true },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
