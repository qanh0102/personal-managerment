const dayjs = require("dayjs");
const Transaction = require("../models/Transaction");

function toClient(doc) {
  const t = doc.toObject({ virtuals: false });
  if (t.categoryId && typeof t.categoryId === "object") {
    t.categoryName = t.categoryId.name;
    t.categoryId = t.categoryId._id;
  }
  return t;
}

function buildDateCriteria({ month, from, to }) {
  if (month) {
    const start = dayjs(`${month}-01`).startOf("month").toDate();
    const end = dayjs(`${month}-01`).endOf("month").toDate();
    return { $gte: start, $lte: end };
  }
  if (from || to) {
    const gte = from ? dayjs(from).startOf("day").toDate() : undefined;
    const lte = to ? dayjs(to).endOf("day").toDate() : undefined;
    if (gte && lte) return { $gte: gte, $lte: lte };
    if (gte) return { $gte: gte };
    if (lte) return { $lte: lte };
  }
  return undefined;
}

exports.listTransactions = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      page = "1",
      limit = "20",
      type,
      categoryId,
      month,
      from,
      to,
      q,
      sort,
    } = req.query;

    const criteria = { userId };
    if (type) criteria.type = type;
    if (categoryId) criteria.categoryId = categoryId;

    const dateCond = buildDateCriteria({ month, from, to });
    if (dateCond) criteria.date = dateCond;

    if (q) {
      criteria.note = { $regex: q, $options: "i" };
    }

    let sortObj = { date: -1, createdAt: -1 };
    if (sort) {
      sortObj = {};
      for (const token of String(sort).split(",")) {
        const key = token.trim();
        if (!key) continue;
        if (key.startsWith("-")) sortObj[key.slice(1)] = -1;
        else sortObj[key] = 1;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [rows, total] = await Promise.all([
      Transaction.find(criteria)
        .populate("categoryId", "name")
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Transaction.countDocuments(criteria),
    ]);

    return res.json({
      data: rows.map(toClient),
      meta: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to list transactions" });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const doc = await Transaction.findOne({ _id: req.params.id, userId })
      .populate("categoryId", "name");
    if (!doc) return res.status(404).json({ message: "Not found" });

    return res.json({ data: toClient(doc) });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to get transaction" });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { type, amount, categoryId, date, note, attachmentUrl } = req.body;
    if (!type || typeof amount === "undefined" || !categoryId || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const doc = await Transaction.create({
      userId,
      type,
      amount,
      categoryId,
      date,
      note: note || "",
      attachmentUrl: attachmentUrl || "",
    });

    const populated = await doc.populate("categoryId", "name");
    return res.status(201).json({ data: toClient(populated) });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to create transaction" });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const payload = req.body;

    const doc = await Transaction.findOneAndUpdate(
      { _id: id, userId },
      payload,
      { new: true }
    ).populate("categoryId", "name");

    if (!doc) return res.status(404).json({ message: "Transaction not found" });

    return res.json({ data: toClient(doc) });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to update transaction" });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    await Transaction.deleteOne({ _id: id, userId });
    return res.json({ data: { ok: true } });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to delete transaction" });
  }
};
