const Lead = require('../models/Lead');

exports.getLeads = async (req, res, next) => {
  try {
    const { status, source, assignedAgent, page = 1, limit = 50 } = req.query;
    const query = { isDeleted: false };
    if (status) query.status = status;
    if (source) query.source = source;
    if (assignedAgent) query.assignedAgent = assignedAgent;

    const skip = (Number(page) - 1) * Number(limit);
    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('client', 'name phone email clientType')
        .populate('property', 'title emirate propertyType price')
        .populate('assignedAgent', 'name')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Lead.countDocuments(query),
    ]);

    res.json({ success: true, count: leads.length, total, pages: Math.ceil(total / Number(limit)), leads });
  } catch (err) {
    next(err);
  }
};

exports.getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false })
      .populate('client', 'name phone email clientType nationality')
      .populate('property', 'title emirate community propertyType price status')
      .populate('assignedAgent', 'name email role')
      .populate('createdBy', 'name');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, lead });
  } catch (err) {
    next(err);
  }
};

exports.createLead = async (req, res, next) => {
  try {
    const lead = await Lead.create({ ...req.body, createdBy: req.user._id });
    await lead.populate('client', 'name phone email');
    res.status(201).json({ success: true, lead });
  } catch (err) {
    next(err);
  }
};

exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    ).populate('client', 'name phone email clientType');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, lead });
  } catch (err) {
    next(err);
  }
};

exports.deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    next(err);
  }
};
