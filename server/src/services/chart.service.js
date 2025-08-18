const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// Helper: chuyển 'YYYY-MM' -> khoảng từ đầu-tháng tới cuối-tháng (UTC)
function monthRange(yyyyMM) {
  const [y, m] = yyyyMM.split('-').map(Number);
  const from = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
  const to = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
  return { from, to };
}

// TỔNG HỢP THÁNG: totalIncome, totalExpense, balance, top 5 categories (expense)
async function summaryByMonth({ userId, month /* 'YYYY-MM' */ }) {
  const { from, to } = monthRange(month);
  const matchBase = {
    userId: new mongoose.Types.ObjectId(userId),
    date: { $gte: from, $lte: to },
  };

  // 1) Tổng thu/chi (group theo type)
  const totalsAgg = await Transaction.aggregate([
    { $match: matchBase },
    { $group: { _id: '$type', total: { $sum: '$amount' } } }
  ]);

  const totals = { income: 0, expense: 0 };
  for (const r of totalsAgg) totals[r._id] = r.total;
  const balance = totals.income - totals.expense;

  // 2) Top 5 danh mục chi (expense)
  const topExpenseAgg = await Transaction.aggregate([
    { $match: { ...matchBase, type: 'expense' } },
    { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' },
    { $project: { _id: 0, categoryId: '$category._id', categoryName: '$category.name', total: 1 } }
  ]);

  return {
    month,
    totals,
    balance,
    topExpenses: topExpenseAgg
  };
}

// CHUỖI DÒNG TIỀN: incomeSeries & expenseSeries theo granularity 'day'|'month'
async function flowSeries({ userId, from, to, granularity = 'day' }) {
  const matchBase = {
    userId: new mongoose.Types.ObjectId(userId)
  };
  if (from || to) {
    matchBase.date = {};
    if (from) matchBase.date.$gte = new Date(from);
    if (to) matchBase.date.$lte = new Date(to);
  }

  const dateFormat = granularity === 'month' ? '%Y-%m' : '%Y-%m-%d';

  // gom income
  const income = await Transaction.aggregate([
    { $match: { ...matchBase, type: 'income' } },
    { $group: { _id: { $dateToString: { format: dateFormat, date: '$date' } }, total: { $sum: '$amount' } } },
    { $project: { _id: 0, date: '$_id', total: 1 } },
    { $sort: { date: 1 } }
  ]);

  // gom expense
  const expense = await Transaction.aggregate([
    { $match: { ...matchBase, type: 'expense' } },
    { $group: { _id: { $dateToString: { format: dateFormat, date: '$date' } }, total: { $sum: '$amount' } } },
    { $project: { _id: 0, date: '$_id', total: 1 } },
    { $sort: { date: 1 } }
  ]);

  return { incomeSeries: income, expenseSeries: expense };
}

module.exports = { summaryByMonth, flowSeries };
