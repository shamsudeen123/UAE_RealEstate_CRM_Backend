const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    nationality: { type: String, trim: true },
    clientType: {
      type: String,
      enum: ['buyer', 'tenant', 'investor', 'landlord'],
      default: 'buyer',
    },
    budgetMin: { type: Number, min: 0 },
    budgetMax: { type: Number, min: 0 },
    preferredType: { type: String },
    preferredEmirate: { type: String },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    source: {
      type: String,
      enum: ['website', 'referral', 'phone', 'walk-in', 'propertyfinder', 'bayut', 'dubizzle', 'other'],
      default: 'other',
    },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

clientSchema.index({ clientType: 1 });
clientSchema.index({ assignedAgent: 1 });
clientSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Client', clientSchema);
