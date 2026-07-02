const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    full_name: { type: String, required: true, trim: true },
    nik: { type: String, required: true, trim: true },
    address_ktp: { type: String, required: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: null, lowercase: true },
    emergency_contact_name: { type: String, required: true },
    emergency_contact_relation: { type: String, required: true },
    emergency_contact_phone: { type: String, required: true },
    status: {
      type: String,
      enum: ['active', 'checked_out', 'blacklisted'],
      default: 'active',
      index: true,
    },
    checkin_date: { type: Date, required: true },
    checkout_date: { type: Date, default: null },
    is_blacklisted: { type: Boolean, default: false },
    blacklist_reason: { type: String, default: null },
    blacklisted_at: { type: Date, default: null },
    blacklisted_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Tenant', tenantSchema);
