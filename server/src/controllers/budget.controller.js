const Budget = require('../models/Budget');

/** helper để lấy userId an toàn */
function pickUserId(req) {
  return req.user?. _id || req.user?. id || null;
}

/** POST /api/v1/budgets */
async function createBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const payload = { ...req.body, userId };
    const doc = await Budget.create(payload);

    const populated = await Budget.findById(doc._id)
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    if (populated?.categoryId && typeof populated.categoryId === 'object') {
      populated.categoryName = populated.categoryId.name;
    }
    return res.status(201).json({ data: populated });
  } catch (err) {
    console.error('[createBudget] error:', err);
    next(err);
  }
}

/** GET /api/v1/budgets?month=YYYY-MM&categoryId=&page=&limit= */
async function listBudgets(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { month, categoryId, page = 1, limit = 20 } = req.query;

    const q = { userId };
    if (month) q.startMonth = month;       // YYYY-MM
    if (categoryId) q.categoryId = categoryId;

    const pageNum = Number(page) || 1;
    const limitNum = Math.min(Number(limit) || 20, 200);
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Budget.find(q)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
        .lean(),
      Budget.countDocuments(q),
    ]);

    const data = items.map((it) => {
      if (it?.categoryId && typeof it.categoryId === 'object') {
        return { ...it, categoryName: it.categoryId.name };
      }
      return it;
    });

    return res.json({ data, meta: { page: pageNum, limit: limitNum, total } });
  } catch (err) {
    console.error('[listBudgets] error:', err);
    next(err);
  }
}

/** GET /api/v1/budgets/:id */
async function getBudgetById(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const doc = await Budget.findOne({ _id: id, userId })
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (doc?.categoryId && typeof doc.categoryId === 'object') {
      doc.categoryName = doc.categoryId.name;
    }
    return res.json({ data: doc });
  } catch (err) {
    console.error('[getBudgetById] error:', err);
    next(err);
  }
}

/** PATCH /api/v1/budgets/:id */
async function updateBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const doc = await Budget.findOneAndUpdate(
      { _id: id, userId },
      { $set: req.body },
      { new: true }
    )
      .populate({ path: 'categoryId', select: 'name kind icon', model: 'Category' })
      .lean();

    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (doc?.categoryId && typeof doc.categoryId === 'object') {
      doc.categoryName = doc.categoryId.name;
    }
    return res.json({ data: doc });
  } catch (err) {
    console.error('[updateBudget] error:', err);
    next(err);
  }
}

/** DELETE /api/v1/budgets/:id */
async function deleteBudget(req, res, next) {
  try {
    const userId = pickUserId(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { id } = req.params;
    const r = await Budget.deleteOne({ _id: id, userId });
    if (r.deletedCount === 0) return res.status(404).json({ message: 'Not found' });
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
