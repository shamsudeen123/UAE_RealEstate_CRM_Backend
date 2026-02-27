const Viewing = require('../models/Viewing');
const { sendViewingConfirmation } = require('../utils/emailService');

exports.getViewings = async (req, res, next) => {
  try {
    const { status, agent, property, from, to, page = 1, limit = 20 } = req.query;
    const query = { isDeleted: false };
    if (status) query.status = status;
    if (agent) query.agent = agent;
    if (property) query.property = property;
    if (from || to) {
      query.scheduledAt = {};
      if (from) query.scheduledAt.$gte = new Date(from);
      if (to) query.scheduledAt.$lte = new Date(new Date(to).setHours(23, 59, 59));
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [viewings, total] = await Promise.all([
      Viewing.find(query)
        .populate('property', 'title emirate community propertyType')
        .populate('client', 'name phone email')
        .populate('agent', 'name')
        .sort({ scheduledAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Viewing.countDocuments(query),
    ]);

    res.json({ success: true, count: viewings.length, total, pages: Math.ceil(total / Number(limit)), viewings });
  } catch (err) {
    next(err);
  }
};

exports.getViewing = async (req, res, next) => {
  try {
    const viewing = await Viewing.findOne({ _id: req.params.id, isDeleted: false })
      .populate('property', 'title emirate community propertyType price bedrooms bathrooms')
      .populate('client', 'name phone email nationality')
      .populate('agent', 'name email');
    if (!viewing) return res.status(404).json({ success: false, message: 'Viewing not found' });
    res.json({ success: true, viewing });
  } catch (err) {
    next(err);
  }
};

exports.createViewing = async (req, res, next) => {
  try {
    const viewing = await Viewing.create({ ...req.body, createdBy: req.user._id });
    await viewing.populate([
      { path: 'property', select: 'title emirate community' },
      { path: 'client', select: 'name phone email' },
      { path: 'agent', select: 'name email' },
    ]);

    // Send confirmation email immediately
    const propertyAddress = [viewing.property?.community, viewing.property?.emirate].filter(Boolean).join(', ');
    sendViewingConfirmation({
      toEmail: viewing.client?.email || null,
      agentEmail: req.user?.email || null,
      clientName: viewing.client?.name,
      propertyTitle: viewing.property?.title,
      propertyAddress,
      scheduledAt: viewing.scheduledAt,
      isReschedule: false,
    }).catch((err) => console.error('[Email] Viewing confirmation failed:', err.message));

    res.status(201).json({ success: true, viewing });
  } catch (err) {
    next(err);
  }
};

exports.updateViewing = async (req, res, next) => {
  try {
    // Capture old scheduledAt to detect rescheduling
    const old = await Viewing.findById(req.params.id).select('scheduledAt');

    const viewing = await Viewing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate([
      { path: 'property', select: 'title emirate community' },
      { path: 'client', select: 'name phone email' },
      { path: 'agent', select: 'name email' },
    ]);
    if (!viewing) return res.status(404).json({ success: false, message: 'Viewing not found' });

    // Send reschedule email if scheduledAt changed
    const isReschedule = req.body.scheduledAt && old &&
      new Date(req.body.scheduledAt).getTime() !== new Date(old.scheduledAt).getTime();
    if (isReschedule) {
      const propertyAddress = [viewing.property?.community, viewing.property?.emirate].filter(Boolean).join(', ');
      sendViewingConfirmation({
        toEmail: viewing.client?.email || null,
        agentEmail: req.user?.email || null,
        clientName: viewing.client?.name,
        propertyTitle: viewing.property?.title,
        propertyAddress,
        scheduledAt: viewing.scheduledAt,
        isReschedule: true,
      }).catch((err) => console.error('[Email] Viewing reschedule email failed:', err.message));
    }

    res.json({ success: true, viewing });
  } catch (err) {
    next(err);
  }
};

exports.deleteViewing = async (req, res, next) => {
  try {
    const viewing = await Viewing.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!viewing) return res.status(404).json({ success: false, message: 'Viewing not found' });
    res.json({ success: true, message: 'Viewing deleted' });
  } catch (err) {
    next(err);
  }
};
