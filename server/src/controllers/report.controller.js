const dayjs = require("dayjs");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");

function buildRange(query = {}) {
  const { month, from, to } = query;
  if (month) {
    const s = dayjs(`${month}-01`).startOf("month");
    const e = dayjs(`${month}-01`).endOf("month");
    return { from: s.toDate(), to: e.toDate() };
  }
  if (from || to) {
    const s = from ? dayjs(from).startOf("day") : null;
    const e = to ? dayjs(to).endOf("day") : null;
    return { from: s ? s.toDate() : undefined, to: e ? e.toDate() : undefined };
  }
  const s = dayjs().startOf("month");
  const e = dayjs().endOf("month");
  return { from: s.toDate(), to: e.toDate() };
}

function buildMatch(userId, range, type) {
  const match = { userId: new mongoose.Types.ObjectId(userId) };
  if (type) match.type = type;
  if (range?.from && range?.to) match.date = { $gte: range.from, $lte: range.to };
  else if (range?.from) match.date = { $gte: range.from };
  else if (range?.to) match.date = { $lte: range.to };
  return match;
}

function dateFmt(granularity) {
  return granularity === "month" ? "%Y-%m" : "%Y-%m-%d";
}

exports.getOverview = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);
    const match = buildMatch(userId, range);

    const agg = await Transaction.aggregate([
      { $match: match },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);

    const totals = { income: 0, expense: 0 };
    for (const row of agg) {
      if (row._id === "income") totals.income = row.total;
      if (row._id === "expense") totals.expense = row.total;
    }
    const balance = totals.income - totals.expense;

    return res.json({ totals, balance });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build overview" });
  }
};

exports.getCategorySummary = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);
    const type = req.query.type === "income" ? "income" : "expense";

    const data = await Transaction.aggregate([
      { $match: buildMatch(userId, range, type) },
      { $group: { _id: "$categoryId", total: { $sum: "$amount" } } },
      {
        $lookup: {
          from: Category.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "cat",
        },
      },
      { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          categoryName: { $ifNull: ["$cat.name", "-"] },
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    return res.json({ data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build category summary" });
  }
};

exports.getTimeSeries = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);
    const fmt = dateFmt(req.query.granularity === "month" ? "month" : "day");

    async function aggBy(type) {
      return await Transaction.aggregate([
        { $match: buildMatch(userId, range, type) },
        {
          $group: {
            _id: { $dateToString: { format: fmt, date: "$date" } },
            total: { $sum: "$amount" },
          },
        },
        { $project: { _id: 0, date: "$_id", total: 1 } },
        { $sort: { date: 1 } },
      ]);
    }

    const [incomeSeries, expenseSeries] = await Promise.all([aggBy("income"), aggBy("expense")]);
    return res.json({ incomeSeries, expenseSeries });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build time series" });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);

    // Tổng thu/chi
    const totalsAgg = await Transaction.aggregate([
      { $match: buildMatch(userId, range) },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);
    const totals = { income: 0, expense: 0 };
    for (const r of totalsAgg) {
      if (r._id === "income") totals.income = r.total;
      if (r._id === "expense") totals.expense = r.total;
    }
    const balance = totals.income - totals.expense;

    // Top chi theo danh mục
    const topExpenses = await Transaction.aggregate([
      { $match: buildMatch(userId, range, "expense") },
      { $group: { _id: "$categoryId", total: { $sum: "$amount" } } },
      {
        $lookup: {
          from: Category.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "cat",
        },
      },
      { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          categoryName: { $ifNull: ["$cat.name", "-"] },
          total: 1,
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]);

    return res.json({ totals, balance, topExpenses });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build summary" });
  }
};

exports.getFlow = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);
    const fmt = dateFmt(req.query.granularity === "month" ? "month" : "day");

    async function aggBy(type) {
      return await Transaction.aggregate([
        { $match: buildMatch(userId, range, type) },
        {
          $group: {
            _id: { $dateToString: { format: fmt, date: "$date" } },
            total: { $sum: "$amount" },
          },
        },
        { $project: { _id: 0, date: "$_id", total: 1 } },
        { $sort: { date: 1 } },
      ]);
    }

    const [incomeSeries, expenseSeries] = await Promise.all([aggBy("income"), aggBy("expense")]);
    return res.json({ incomeSeries, expenseSeries });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build flow" });
  }
};
