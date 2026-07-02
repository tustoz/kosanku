const mongoose = require('mongoose');

const roomPhotoSchema = new mongoose.Schema(
  {
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    url: { type: String, required: true },
    file_id: { type: String, required: true },
    caption: { type: String, default: null },
    order: { type: Number, default: 0 },
    uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('RoomPhoto', roomPhotoSchema);
