const mongoose = require('mongoose');

const broadcastSchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null },
    title: { type: String, required: true },
    message: { type: String, required: true },
    channel: { type: String, enum: ['whatsapp', 'fcm', 'both'], default: 'both' },
    target_type: {
      type: String,
      enum: ['all_tenants', 'specific_room', 'specific_tenant'],
      default: 'all_tenants',
    },
    target_ids: [{ type: mongoose.Schema.Types.ObjectId }],
    sent_count: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'sent', 'failed'], default: 'draft' },
    sent_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Broadcast', broadcastSchema);
