const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    property_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    tenant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null },
    visitor_name: { type: String, required: true, trim: true },
    visitor_phone: { type: String, default: null },
    purpose: { type: String, default: null },
    check_in_time: { type: Date, required: true, default: Date.now },
    check_out_time: { type: Date, default: null },
    vehicle_plate: { type: String, default: null },
    notes: { type: String, default: null },
    recorded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Visitor', visitorSchema);
