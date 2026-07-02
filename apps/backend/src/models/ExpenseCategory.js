const mongoose = require('mongoose');

const expenseCategorySchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    is_active: { type: Boolean, default: true },
    deleted_at: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('ExpenseCategory', expenseCategorySchema);
