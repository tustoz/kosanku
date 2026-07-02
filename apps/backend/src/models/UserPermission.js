const mongoose = require('mongoose');

const userPermissionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    permissions: [{ type: String }],
    granted_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    granted_at: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: false, updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('UserPermission', userPermissionSchema);
