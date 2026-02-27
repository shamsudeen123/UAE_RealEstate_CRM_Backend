const mongoose = require('mongoose');

const viewingSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no-show'],
      default: 'scheduled',
    },
    feedback: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reminderSent: { type: Boolean, default: false },
    reminderSentAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

viewingSchema.index({ scheduledAt: -1 });
viewingSchema.index({ status: 1 });
viewingSchema.index({ agent: 1 });
viewingSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Viewing', viewingSchema);
