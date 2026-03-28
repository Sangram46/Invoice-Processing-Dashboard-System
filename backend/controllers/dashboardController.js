const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');

const getDashboardStats = async (req, res, next) => {
  try {
    const userFilter = req.user.role === 'admin' ? {} : { userId: req.user.id };

    // Aggregation requires ObjectId, not string
    const aggMatch =
      req.user.role === 'admin'
        ? {}
        : { userId: new mongoose.Types.ObjectId(req.user.id) };

    const [totalInvoices, statusCounts, amountStats, monthlyData, recentInvoices] =
      await Promise.all([
        Invoice.countDocuments(userFilter),
        Invoice.aggregate([
          { $match: aggMatch },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Invoice.aggregate([
          { $match: aggMatch },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: '$amount' },
              avgAmount: { $avg: '$amount' },
              maxAmount: { $max: '$amount' },
              minAmount: { $min: '$amount' },
            },
          },
        ]),
        Invoice.aggregate([
          { $match: aggMatch },
          {
            $group: {
              _id: {
                year: { $year: '$date' },
                month: { $month: '$date' },
              },
              count: { $sum: 1 },
              totalAmount: { $sum: '$amount' },
            },
          },
          { $sort: { '_id.year': -1, '_id.month': -1 } },
          { $limit: 12 },
        ]),
        Invoice.find(userFilter)
          .populate('userId', 'name email')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    const statusMap = {};
    statusCounts.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    const stats = amountStats[0] || { totalAmount: 0, avgAmount: 0, maxAmount: 0, minAmount: 0 };

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const formattedMonthly = monthlyData
      .reverse()
      .map((m) => ({
        label: `${months[m._id.month - 1]} ${m._id.year}`,
        count: m.count,
        totalAmount: m.totalAmount,
      }));

    res.json({
      overview: {
        totalInvoices,
        totalAmount: stats.totalAmount,
        avgAmount: Math.round(stats.avgAmount * 100) / 100,
        maxAmount: stats.maxAmount,
        minAmount: stats.minAmount,
      },
      statusBreakdown: {
        pending: statusMap.pending || 0,
        paid: statusMap.paid || 0,
        overdue: statusMap.overdue || 0,
        cancelled: statusMap.cancelled || 0,
      },
      monthlyData: formattedMonthly,
      recentInvoices,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
