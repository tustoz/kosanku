const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    tenant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    tracking_number: { type: String, default: null },
    sender: { type: String, default: null },
    courier: { type: String, default: null },
    description: { type: String, default: null },
    status: { type: String, enum: ['arrived', 'picked_up'], default: 'arrived' },
    arrived_at: { type: Date, required: true, default: Date.now },
    picked_up_at: { type: Date, default: null },
    received_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    photo_url: { type: String, default: null },
    photo_file_id: { type: String, default: null },
    notification_sent: { type: Boolean, default: false },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Package', packageSchema);
