const Property = require('../models/Property');

exports.getProperties = async (req, res, next) => {
  try {
    const {
      propertyType, purpose, status, emirate, minPrice, maxPrice,
      listingAgent, search, page = 1, limit = 20,
    } = req.query;

    const query = { isDeleted: false };
    if (propertyType) query.propertyType = propertyType;
    if (purpose) query.purpose = purpose;
    if (status) query.status = status;
    if (emirate) query.emirate = emirate;
    if (listingAgent) query.listingAgent = listingAgent;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { community: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { developer: { $regex: search, $options: 'i' } },
      ];
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(query)
        .populate('listingAgent', 'name email')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Property.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: properties.length,
      total,
      pages: Math.ceil(total / Number(limit)),
      properties,
    });
  } catch (err) {
    next(err);
  }
};

exports.getProperty = async (req, res, next) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, isDeleted: false })
      .populate('listingAgent', 'name email role')
      .populate('createdBy', 'name');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, property });
  } catch (err) {
    next(err);
  }
};

exports.createProperty = async (req, res, next) => {
  try {
    const property = await Property.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, property });
  } catch (err) {
    next(err);
  }
};

exports.updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, property });
  } catch (err) {
    next(err);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, message: 'Property deleted' });
  } catch (err) {
    next(err);
  }
};
