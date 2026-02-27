const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    source: {
      type: String,
      enum: ['website', 'referral', 'phone', 'walk-in', 'propertyfinder', 'bayut', 'dubizzle', 'other'],
      default: 'other',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'closed', 'lost'],
      default: 'new',
    },
    notes: { type: String, trim: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    followUpDate: { type: Date },
    followUpReminderSent: { type: Boolean, default: false },
    followUpReminderSentAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

leadSchema.index({ status: 1 });
leadSchema.index({ assignedAgent: 1 });
leadSchema.index({ client: 1 });
leadSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Lead', leadSchema);
