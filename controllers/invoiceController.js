const Invoice = require('../models/Invoice');
const generateInvoiceNo = require('../utils/generateInvoiceNo');

exports.getInvoices = async (req, res, next) => {
  try {
    const { invoiceStatus, client, page = 1, limit = 20 } = req.query;
    const query = {};
    if (invoiceStatus) query.invoiceStatus = invoiceStatus;
    if (client) query.client = client;

    const skip = (Number(page) - 1) * Number(limit);
    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate('client', 'name phone email')
        .populate('deal', 'dealType agreedPrice')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Invoice.countDocuments(query),
    ]);

    res.json({ success: true, count: invoices.length, total, pages: Math.ceil(total / Number(limit)), invoices });
  } catch (err) {
    next(err);
  }
};

exports.getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('client', 'name phone email nationality')
      .populate('deal', 'dealType agreedPrice commissionAmount property')
      .populate('createdBy', 'name');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, invoice });
  } catch (err) {
    next(err);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const invoiceNo = await generateInvoiceNo();
    const invoice = await Invoice.create({ ...req.body, invoiceNo, createdBy: req.user._id });
    res.status(201).json({ success: true, invoice });
  } catch (err) {
    next(err);
  }
};
