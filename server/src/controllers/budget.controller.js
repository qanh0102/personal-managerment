const Budget = require('../models/Budget');

function pickUserId(req) {
  return req.userId || req.user?._id || req.user?.id || null;
}

async function createBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const payload = { ...req.body, userId };
    const doc = await Budget.create(payload);

    const populated = await Budget.findById(doc._id)
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    const data = populated
      ? {
          ...populated,
          categoryName:
            populated?.categoryId && typeof populated.categoryId === 'object'
              ? populated.categoryId.name
              : undefined,
        }
      : doc;

    return res.status(201).json({ data });
  } catch (err) {
    console.error('[createBudget] error:', err);
    next(err);
  }
}

async function listBudgets(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const {
      page = 1,
      limit = 50,
      month, 
    } = req.query || {};

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const skip = (pageNum - 1) * limitNum;

    const q = { userId };
    if (month) q.startMonth = String(month);

    const [items, total] = await Promise.all([
      Budget.find(q)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
        .lean(),
      Budget.countDocuments(q),
    ]);

    const data = (items || []).map((it) => {
      if (it?.categoryId && typeof it.categoryId === 'object') {
        return { ...it, categoryName: it.categoryId.name };
      }
      return it;
    });

    return res.json({
      data,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error('[listBudgets] error:', err);
    next(err);
  }
}

async function getBudgetById(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const doc = await Budget.findOne({ _id: id, userId })
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    if (!doc) return res.status(404).json({ message: 'Not found' });

    const data =
      doc?.categoryId && typeof doc.categoryId === 'object'
        ? { ...doc, categoryName: doc.categoryId.name }
        : doc;

    return res.json({ data });
  } catch (err) {
    console.error('[getBudgetById] error:', err);
    next(err);
  }
}

async function updateBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const payload = { ...req.body };
    delete payload.userId;

    const doc = await Budget.findOneAndUpdate(
      { _id: id, userId },
      { $set: payload },
      { new: true }
    )
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    if (!doc) return res.status(404).json({ message: 'Not found' });

    const data =
      doc?.categoryId && typeof doc.categoryId === 'object'
        ? { ...doc, categoryName: doc.categoryId.name }
        : doc;

    return res.json({ data });
  } catch (err) {
    console.error('[updateBudget] error:', err);
    next(err);
  }
}

async function deleteBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const doc = await Budget.findOneAndDelete({ _id: id, userId }).lean();

    if (!doc) return res.status(404).json({ message: 'Not found' });
    return res.json({ data: { ok: true } });
  } catch (err) {
    console.error('[deleteBudget] error:', err);
    next(err);
  }
}

module.exports = {
  createBudget,
  listBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
};
