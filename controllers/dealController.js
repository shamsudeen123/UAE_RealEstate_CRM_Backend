const Deal = require('../models/Deal');

exports.getDeals = async (req, res, next) => {
  try {
    const { dealType, status, agent, from, to, page = 1, limit = 20 } = req.query;
    const query = { isDeleted: false };
    if (dealType) query.dealType = dealType;
    if (status) query.status = status;
    if (agent) query.agent = agent;
    if (from || to) {
      query.dealDate = {};
      if (from) query.dealDate.$gte = new Date(from);
      if (to) query.dealDate.$lte = new Date(new Date(to).setHours(23, 59, 59));
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [deals, total] = await Promise.all([
      Deal.find(query)
        .populate('property', 'title emirate community propertyType')
        .populate('client', 'name phone email')
        .populate('agent', 'name')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Deal.countDocuments(query),
    ]);

    res.json({ success: true, count: deals.length, total, pages: Math.ceil(total / Number(limit)), deals });
  } catch (err) {
    next(err);
  }
};

exports.getDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findOne({ _id: req.params.id, isDeleted: false })
      .populate('property', 'title emirate community propertyType price bedrooms bathrooms areaSqft')
      .populate('client', 'name phone email nationality clientType')
      .populate('agent', 'name email role')
      .populate('createdBy', 'name');
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    res.json({ success: true, deal });
  } catch (err) {
    next(err);
  }
};

exports.createDeal = async (req, res, next) => {
  try {
    const deal = await Deal.create({ ...req.body, createdBy: req.user._id });
    await deal.populate([
      { path: 'property', select: 'title emirate' },
      { path: 'client', select: 'name phone' },
    ]);
    res.status(201).json({ success: true, deal });
  } catch (err) {
    next(err);
  }
};

exports.updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    ).populate([
      { path: 'property', select: 'title emirate' },
      { path: 'client', select: 'name phone' },
      { path: 'agent', select: 'name' },
    ]);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    res.json({ success: true, deal });
  } catch (err) {
    next(err);
  }
};

exports.deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
    res.json({ success: true, message: 'Deal deleted' });
  } catch (err) {
    next(err);
  }
};
