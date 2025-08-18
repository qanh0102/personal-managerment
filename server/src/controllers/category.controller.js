const Category = require("../models/Category");
const Transaction = require("../models/Transaction");

function normalizeType(input) {
  const v = input?.type || input?.kind;
  if (v === "income" || v === "expense") return v;
  return undefined;
}

exports.listCategories = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const type = normalizeType(req.query);
    const q = { userId };
    if (type) q.type = type;

    const cats = await Category.find(q).sort({ name: 1 });
    return res.json({ data: cats });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to list categories" });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const doc = await Category.findOne({ _id: req.params.id, userId });
    if (!doc) return res.status(404).json({ message: "Not found" });

    return res.json({ data: doc });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to get category" });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const type = normalizeType(req.body);
    const { name, icon } = req.body;
    if (!name || !type) {
      return res.status(400).json({ message: "Missing name or type" });
    }

    const doc = await Category.create({
      userId,
      name: String(name).trim(),
      type,
      icon: icon || "",
    });

    return res.status(201).json({ data: doc });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    return res.status(400).json({ message: err.message || "Failed to create category" });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const payload = {};
    if (typeof req.body.name !== "undefined") {
      payload.name = String(req.body.name).trim();
    }
    const newType = normalizeType(req.body);
    if (newType) payload.type = newType;
    if (typeof req.body.icon !== "undefined") payload.icon = String(req.body.icon);

    const doc = await Category.findOneAndUpdate({ _id: id, userId }, payload, { new: true });
    if (!doc) return res.status(404).json({ message: "Category not found" });

    return res.json({ data: doc });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    return res.status(400).json({ message: err.message || "Failed to update category" });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;

    const inUse = await Transaction.exists({ userId, categoryId: id });
    if (inUse) {
      return res.status(409).json({ message: "Category is in use by transactions" });
    }

    await Category.deleteOne({ _id: id, userId });
    return res.json({ data: { ok: true } });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || "Failed to delete category" });
  }
};
