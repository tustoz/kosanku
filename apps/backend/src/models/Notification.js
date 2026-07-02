const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'invoice_reminder',
        'payment_success',
        'package_arrived',
        'broadcast',
        'subscription_reminder',
        'subscription_suspended',
        'visitor_log',
        'review_request',
        'system',
      ],
      required: true,
      index: true,
    },
    title_id: { type: String, default: '' },
    title_en: { type: String, default: '' },
    body_id: { type: String, default: '' },
    body_en: { type: String, default: '' },
    data: { type: mongoose.Schema.Types.Mixed, default: null },
    channel: {
      type: String,
      enum: ['fcm', 'whatsapp', 'both'],
      default: 'both',
    },
    is_read: { type: Boolean, default: false, index: true },
    read_at: { type: Date, default: null },
    sent_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

module.exports = mongoose.model('Notification', notificationSchema);
