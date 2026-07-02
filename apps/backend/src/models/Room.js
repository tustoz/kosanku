const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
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
    room_number: { type: String, required: true, trim: true },
    floor: { type: String, default: null },
    capacity: { type: Number, required: true, default: 1 },
    is_sharing: { type: Boolean, default: false },
    current_occupants: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['available', 'occupied', 'full', 'maintenance'],
      default: 'available',
      index: true,
    },
    price: { type: Number, required: true },
    price_sharing: { type: Number, default: null },
    facilities: [{ type: String }],
    description: { type: String, default: null },
    payment_scheme: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      required: true,
      default: 'monthly',
    },
    is_active: { type: Boolean, default: true },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Room', roomSchema);
