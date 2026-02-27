const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    dealType: { type: String, enum: ['sale', 'rent', 'renewal'], required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['in-progress', 'pending-docs', 'completed', 'cancelled'],
      default: 'in-progress',
    },
    listingPrice: { type: Number, required: true, min: 0 },
    agreedPrice: { type: Number, required: true, min: 0 },
    commissionRate: { type: Number, default: 2, min: 0, max: 100 },
    commissionAmount: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ['cash', 'mortgage', 'installment', 'cheque'],
      default: 'cash',
    },
    dealDate: { type: Date, default: Date.now },
    handoverDate: { type: Date },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

dealSchema.pre('save', function (next) {
  this.commissionAmount = (this.agreedPrice * this.commissionRate) / 100;
  next();
});

dealSchema.index({ status: 1 });
dealSchema.index({ agent: 1 });
dealSchema.index({ property: 1 });
dealSchema.index({ client: 1 });
dealSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Deal', dealSchema);
