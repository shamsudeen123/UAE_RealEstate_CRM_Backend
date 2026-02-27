const Property = require('../models/Property');
const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const Viewing = require('../models/Viewing');
const Expense = require('../models/Expense');

exports.getKPIs = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);

    const [
      totalListings,
      dealsClosedThisMonth,
      commissionThisMonth,
      newLeadsThisWeek,
      viewingsScheduled,
      pipelineDeals,
    ] = await Promise.all([
      Property.countDocuments({ isDeleted: false, status: 'available' }),
      Deal.countDocuments({ isDeleted: false, status: 'completed', dealDate: { $gte: startOfMonth } }),
      Deal.aggregate([
        { $match: { isDeleted: false, status: 'completed', dealDate: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$commissionAmount' } } },
      ]).then((r) => r[0]?.total || 0),
      Lead.countDocuments({ isDeleted: false, createdAt: { $gte: startOfWeek } }),
      Viewing.countDocuments({ status: 'scheduled', scheduledAt: { $gte: now } }),
      Deal.aggregate([
        { $match: { isDeleted: false, status: { $in: ['in-progress', 'pending-docs'] } } },
        { $group: { _id: null, total: { $sum: '$agreedPrice' } } },
      ]).then((r) => r[0]?.total || 0),
    ]);

    res.json({
      success: true,
      kpis: {
        totalListings,
        dealsClosedThisMonth,
        commissionThisMonth,
        newLeadsThisWeek,
        viewingsScheduled,
        pipelineValue: pipelineDeals,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getDealTrend = async (req, res, next) => {
  try {
    const now = new Date();
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
    }

    const data = await Deal.aggregate([
      {
        $match: {
          isDeleted: false,
          status: 'completed',
          dealDate: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$dealDate' }, month: { $month: '$dealDate' } },
          revenue: { $sum: '$agreedPrice' },
          commission: { $sum: '$commissionAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trend = months.map(({ year, month }) => {
      const found = data.find((d) => d._id.year === year && d._id.month === month);
      return {
        month: MONTHS[month - 1],
        revenue: found?.revenue || 0,
        commission: found?.commission || 0,
        count: found?.count || 0,
      };
    });

    res.json({ success: true, trend });
  } catch (err) {
    next(err);
  }
};

exports.getPropertiesByType = async (req, res, next) => {
  try {
    const data = await Property.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$propertyType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const result = data.map((d) => ({
      name: d._id.charAt(0).toUpperCase() + d._id.slice(1),
      value: d.count,
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

exports.getRecentDeals = async (req, res, next) => {
  try {
    const deals = await Deal.find({ isDeleted: false })
      .populate('property', 'title emirate propertyType')
      .populate('client', 'name')
      .populate('agent', 'name')
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({ success: true, deals });
  } catch (err) {
    next(err);
  }
};
