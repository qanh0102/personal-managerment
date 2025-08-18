const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const getMonthRange = (yyyyMM) => {
  const [y, m] = yyyyMM.split('-').map(Number);
  const from = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
  const to = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
  return { from, to };
};

async function sumByCategory({ userId, from, to, type }) {
  const match = { userId: new mongoose.Types.ObjectId(userId) };
  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(from);
    if (to) match.date.$lte = new Date(to);
  }
  if (type) match.type = type;

  const agg = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: '$categoryId', total: { $sum: '$amount' } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { _id: 0, categoryId: '$category._id', categoryName: '$category.name', kind: '$category.kind', total: 1 } },
    { $sort: { total: -1 } }
  ]);
  return agg;
}

async function timeSeries({ userId, from, to, type, granularity = 'day' }) {
  const match = { userId: new mongoose.Types.ObjectId(userId) };
  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(from);
    if (to) match.date.$lte = new Date(to);
  }
  if (type) match.type = type;

  const dateFormat = granularity === 'month' ? '%Y-%m' : '%Y-%m-%d';

  const agg = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: { $dateToString: { format: dateFormat, date: '$date' } }, total: { $sum: '$amount' } } },
    { $project: { _id: 0, date: '$_id', total: 1 } },
    { $sort: { date: 1 } }
  ]);

  return agg;
}

async function budgetUsage({ userId, categoryId, startMonth }) {
  const { from, to } = getMonthRange(startMonth);

  const match = {
    userId: new mongoose.Types.ObjectId(userId),
    categoryId: new mongoose.Types.ObjectId(categoryId),
    type: 'expense',
    date: { $gte: from, $lte: to }
  };

  const agg = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: null, spent: { $sum: '$amount' } } },
    { $project: { _id: 0, spent: 1 } }
  ]);

  const spent = agg[0]?.spent || 0;
  return { from, to, spent };
}

module.exports = { sumByCategory, timeSeries, budgetUsage, getMonthRange };
