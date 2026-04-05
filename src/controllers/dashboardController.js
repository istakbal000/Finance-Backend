const Record = require('../models/Record');
const { success, error } = require('../utils/response');

exports.summary = async (req, res) => {
  try {
    const match = { isDeleted: false };
    const agg = await Record.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const totals = { income: 0, expense: 0 };
    agg.forEach((a) => (totals[a._id] = a.total));
    const totalIncome = totals.income || 0;
    const totalExpenses = totals.expense || 0;
    const netBalance = totalIncome - totalExpenses;
    const totalTransactions = await Record.countDocuments({ isDeleted: false });

    return success(res, 'Summary fetched', { totalIncome, totalExpenses, netBalance, totalTransactions });
  } catch (err) {
    return error(res, 'Failed to build summary', [], 500);
  }
};

exports.categoryBreakdown = async (req, res) => {
  try {
    const agg = await Record.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: { category: '$category', type: '$type' }, total: { $sum: '$amount' } } },
      { $project: { category: '$_id.category', type: '$_id.type', total: 1, _id: 0 } }
    ]);
    return success(res, 'Category breakdown fetched', { breakdown: agg });
  } catch (err) {
    return error(res, 'Failed to fetch breakdown', [], 500);
  }
};

exports.recentActivity = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const records = await Record.find({ isDeleted: false }).sort({ date: -1 }).limit(limit).populate('createdBy', 'name');
    return success(res, 'Recent activity', { records });
  } catch (err) {
    return error(res, 'Failed to fetch recent activity', [], 500);
  }
};

exports.monthlyTrends = async (req, res) => {
  try {
    const agg = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // reshape
    const map = {};
    agg.forEach((r) => {
      const key = `${r._id.year}-${String(r._id.month).padStart(2, '0')}`;
      map[key] = map[key] || { month: key, income: 0, expense: 0 };
      map[key][r._id.type] = r.total;
    });

    const trends = Object.values(map);
    return success(res, 'Monthly trends fetched', { trends });
  } catch (err) {
    return error(res, 'Failed to fetch trends', [], 500);
  }
};
