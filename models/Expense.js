const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['marketing', 'maintenance', 'office', 'staff', 'utilities', 'other'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    vendor: { type: String, trim: true },
    date: { type: Date, default: Date.now },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

expenseSchema.index({ category: 1 });
expenseSchema.index({ date: -1 });
expenseSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
