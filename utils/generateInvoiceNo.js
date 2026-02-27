const Counter = require('../models/Counter');

const generateInvoiceNo = async () => {
  const year = new Date().getFullYear();
  const key = `invoiceNo_${year}`;
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `RE-${year}-${String(counter.seq).padStart(4, '0')}`;
};

module.exports = generateInvoiceNo;
