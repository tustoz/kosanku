const mongoose = require('mongoose');

const propertySettingsSchema = new mongoose.Schema(
  {
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      unique: true,
      index: true,
    },
    feature_blacklist_enabled: { type: Boolean, default: false },
    feature_deposit_enabled: { type: Boolean, default: false },
    feature_review_enabled: { type: Boolean, default: false },
    feature_package_enabled: { type: Boolean, default: false },
    feature_visitor_log_enabled: { type: Boolean, default: true },
    photo_id_required: { type: Boolean, default: false },
    tenant_photo_required: { type: Boolean, default: false },
    invoice_reminder_days_before: { type: Number, default: 3 },
    late_payment_grace_period_days: { type: Number, default: 0 },
    whatsapp_notification_enabled: { type: Boolean, default: true },
    fcm_notification_enabled: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: false, updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('PropertySettings', propertySettingsSchema);
