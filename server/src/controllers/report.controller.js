const dayjs = require("dayjs");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");
const Budget = require("../models/Budget");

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

/* ===================== OVERVIEW ===================== */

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

/* ===================== CATEGORY SUMMARY ===================== */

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

/* ===================== TIME SERIES ===================== */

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

    const [incomeSeries, expenseSeries] = await Promise.all([
      aggBy("income"),
      aggBy("expense"),
    ]);
    return res.json({ incomeSeries, expenseSeries });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build time series" });
  }
};

/* ===================== SUMMARY ===================== */

exports.getSummary = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const range = buildRange(req.query);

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

/* ===================== FLOW ===================== */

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

    const [incomeSeries, expenseSeries] = await Promise.all([
      aggBy("income"),
      aggBy("expense"),
    ]);
    return res.json({ incomeSeries, expenseSeries });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build flow" });
  }
};

/* ===================== BUDGET USAGE ===================== */

exports.getBudgetUsage = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { month } = req.query;
    if (!month) {
      return res.status(400).json({ message: "Thiếu tham số month (YYYY-MM)" });
    }

    const range = buildRange({ month });

    const budgets = await Budget.find({
      userId,
      period: "monthly",
      startMonth: month,
    }).populate("categoryId", "name type");

    const results = [];

    for (const budget of budgets) {
      if (!budget.categoryId || budget.categoryId.type !== "expense") continue;

      const agg = await Transaction.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(userId),
            type: "expense",
            categoryId: budget.categoryId._id,
            date: { $gte: range.from, $lte: range.to },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      const spentAmount = agg.length ? agg[0].total : 0;
      const usedPercent =
        budget.limitAmount > 0
          ? (spentAmount / budget.limitAmount) * 100
          : 0;

      let level = "SAFE";
      let message = "";
      let advice = "";

      if (usedPercent < 70) {
        message = "Chi tiêu đang trong giới hạn an toàn";
        advice =
          "Bạn đang kiểm soát tốt chi tiêu ở danh mục này. Nên tiếp tục duy trì thói quen hiện tại.";
      } else if (usedPercent < 90) {
        level = "WARNING";
        message = "Chi tiêu đang tiến gần đến giới hạn ngân sách";
        advice =
          "Bạn đã sử dụng phần lớn ngân sách. Nên hạn chế các khoản chi không cần thiết để tránh vượt ngân sách.";
      } else {
        level = "DANGER";
        message = "Chi tiêu đã vượt hoặc sắp vượt ngân sách";
        advice =
          "Bạn nên xem xét điều chỉnh kế hoạch chi tiêu hoặc cập nhật lại ngân sách cho phù hợp.";
      }

      results.push({
        budgetId: budget._id,
        categoryId: budget.categoryId._id,
        categoryName: budget.categoryId.name,
        limitAmount: budget.limitAmount,
        spentAmount,
        usedPercent: Number(usedPercent.toFixed(1)),
        level,
        message,
        advice,
      });
    }

    return res.json(results);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build budget usage" });
  }
};

/* ===================== OVERALL BALANCE (NEW) ===================== */

exports.getOverallBalance = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const agg = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    for (const row of agg) {
      if (row._id === "income") totalIncome = row.total;
      if (row._id === "expense") totalExpense = row.total;
    }

    const overallBalance = totalIncome - totalExpense;

    return res.json({
      totalIncome,
      totalExpense,
      overallBalance,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to build overall balance" });
  }
};
