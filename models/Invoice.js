const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, default: 1, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, unique: true },
    deal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal' },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    invoiceStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid'],
      default: 'unpaid',
    },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

invoiceSchema.pre('save', function (next) {
  if (this.paidAmount >= this.grandTotal) {
    this.invoiceStatus = 'paid';
  } else if (this.paidAmount > 0) {
    this.invoiceStatus = 'partial';
  } else {
    this.invoiceStatus = 'unpaid';
  }
  next();
});

invoiceSchema.index({ invoiceStatus: 1 });
invoiceSchema.index({ client: 1 });
invoiceSchema.index({ deal: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
