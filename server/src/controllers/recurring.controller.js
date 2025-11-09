const dayjs = require("dayjs");
const Recurring = require("../models/Recurring");
const { nextFrom } = require("../services/recurring.service");

function normalizeType(body = {}) {
  if (!body) return body;
  const out = { ...body };
  if (!out.type && out.kind) out.type = out.kind;
  delete out.kind;
  return out;
}

function clampNextRun(startDate, frequency, endDate) {
  const now = dayjs();
  let nextRun = dayjs(startDate);
  if (nextRun.isBefore(now, "minute")) {
    let tmp = nextRun.toDate();
    while (dayjs(tmp).isBefore(now, "minute")) {
      tmp = nextFrom(tmp, frequency);
      if (endDate && dayjs(tmp).isAfter(endDate, "minute")) break;
    }
    nextRun = dayjs(tmp);
  }
  return nextRun.toDate();
}

// POST /api/v1/recurring
async function createRecurring(req, res, next) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const body = normalizeType(req.body);
    const { categoryId, type, amount, note = "", frequency, startDate, endDate } = body;

    if (endDate && dayjs(endDate).isBefore(dayjs(startDate), "day")) {
      return res.status(400).json({ message: "endDate must be after startDate" });
    }

    const nextRun = clampNextRun(startDate, frequency, endDate);

    const doc = await Recurring.create({
      userId,
      categoryId,
      type,
      amount,
      note,
      frequency,
      startDate,
      endDate,
      nextRun,
    });

    return res.status(201).json({ data: doc });
  } catch (err) {
    console.error("[Recurring][createRecurring]", err);
    next(err);
  }
}

// GET /api/v1/recurring
async function listRecurring(req, res, next) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const type = (req.query.type === "income" || req.query.type === "expense") ? req.query.type : undefined;
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "50", 10), 1), 200);

    const q = { userId };
    if (type) q.type = type;

    const [rows, total] = await Promise.all([
      Recurring.find(q).populate("categoryId", "name type").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Recurring.countDocuments(q),
    ]);

    return res.json({
      data: rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("[Recurring][listRecurring]", err);
    next(err);
  }
}

// GET /api/v1/recurring/:id
async function getRecurringById(req, res, next) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const doc = await Recurring.findOne({ _id: id, userId }).populate("categoryId", "name type");
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json({ data: doc });
  } catch (err) {
    console.error("[Recurring][getRecurringById]", err);
    next(err);
  }
}

// PATCH /api/v1/recurring/:id
async function updateRecurring(req, res, next) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const body = normalizeType(req.body);

    const doc = await Recurring.findOne({ _id: id, userId });
    if (!doc) return res.status(404).json({ message: "Not found" });

    const before = {
      frequency: doc.frequency,
      startDate: doc.startDate,
      endDate: doc.endDate,
    };

    // cập nhật các field được phép
    if (body.categoryId) doc.categoryId = body.categoryId;
    if (body.type) doc.type = body.type;
    if (typeof body.amount === "number") doc.amount = body.amount;
    if (typeof body.note === "string") doc.note = body.note;
    if (body.frequency) doc.frequency = body.frequency;
    if (body.startDate) doc.startDate = body.startDate;
    if (body.endDate !== undefined) doc.endDate = body.endDate;

    // nếu thay đổi startDate/frequency/endDate thì tính lại nextRun
    const freqChanged = before.frequency !== doc.frequency;
    const startChanged = dayjs(before.startDate).valueOf() !== dayjs(doc.startDate).valueOf();
    const endChanged = (before.endDate || null)?.valueOf?.() !== (doc.endDate || null)?.valueOf?.();

    if (freqChanged || startChanged || endChanged) {
      if (doc.endDate && dayjs(doc.endDate).isBefore(dayjs(doc.startDate), "day")) {
        return res.status(400).json({ message: "endDate must be after startDate" });
      }
      doc.nextRun = clampNextRun(doc.startDate, doc.frequency, doc.endDate);
    }

    await doc.save();
    return res.json({ data: doc });
  } catch (err) {
    console.error("[Recurring][updateRecurring]", err);
    next(err);
  }
}

// DELETE /api/v1/recurring/:id
async function deleteRecurring(req, res, next) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const r = await Recurring.deleteOne({ _id: id, userId });
    if (r.deletedCount === 0) return res.status(404).json({ message: "Not found" });
    return res.json({ data: { ok: true } });
  } catch (err) {
    console.error("[Recurring][deleteRecurring]", err);
    next(err);
  }
}

module.exports = {
  createRecurring,
  listRecurring,
  getRecurringById,
  updateRecurring,
  deleteRecurring,
};
