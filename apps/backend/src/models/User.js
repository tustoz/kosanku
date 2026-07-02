const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true, default: null },
    password_hash: { type: String, required: true },
    role: {
      type: String,
      enum: ['super_admin', 'owner', 'security', 'tenant'],
      required: true,
      index: true,
    },
    avatar_url: { type: String, default: null },
    avatar_file_id: { type: String, default: null },
    language_preference: { type: String, enum: ['id', 'en'], default: 'id' },
    fcm_token: { type: String, default: null },
    is_active: { type: Boolean, default: false },
    is_suspended: { type: Boolean, default: false },
    suspended_at: { type: Date, default: null },
    suspension_reason: { type: String, default: null },
    last_login_at: { type: Date, default: null },
    email_verified_at: { type: Date, default: null },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

userSchema.index({ email: 1, is_deleted: 1 });

module.exports = mongoose.model('User', userSchema);
