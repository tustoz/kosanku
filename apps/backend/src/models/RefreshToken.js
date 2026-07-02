const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    token_hash: { type: String, required: true },
    family: { type: String, required: true, index: true },
    device_info: { type: String, default: null },
    ip_address: { type: String, default: null },
    is_revoked: { type: Boolean, default: false },
    expires_at: { type: Date, required: true },
    used_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
