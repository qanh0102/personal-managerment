const dayjs = require("dayjs");
const fs = require("fs");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");
const { parseTransactionExcel } = require("../utils/excel");

/**
 * Chuẩn hóa dữ liệu trả về frontend
 */
function toClient(doc) {
  const t = doc.toObject({ virtuals: false });
  if (t.categoryId && typeof t.categoryId === "object") {
    t.categoryName = t.categoryId.name;
    t.categoryId = t.categoryId._id;
  }
  return t;
}

/**
 * Kiểm tra giao dịch có thuộc tháng hiện tại không
 */
function isCurrentMonth(date) {
  return dayjs(date).isSame(dayjs(), "month");
}

/**
 * Tạo điều kiện lọc theo ngày / tháng
 */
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

/**
 * GET /transactions
 */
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

    if (q) criteria.note = { $regex: q, $options: "i" };

    let sortObj = { date: -1, createdAt: -1 };
    if (sort) {
      sortObj = {};
      for (const token of String(sort).split(",")) {
        const key = token.trim();
        if (!key) continue;
        sortObj[key.startsWith("-") ? key.slice(1) : key] =
          key.startsWith("-") ? -1 : 1;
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

/**
 * POST /transactions
 */
exports.createTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { type, amount, categoryId, date, note, attachmentUrl } = req.body;
    if (!type || typeof amount === "undefined" || !categoryId || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const category = await Category.findOne({ _id: categoryId, userId });
    if (!category || category.type !== type) {
      return res.status(400).json({
        message: "Danh mục không phù hợp với loại giao dịch",
      });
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
    return res.status(400).json({ message: err.message });
  }
};

/**
 * POST /transactions/import
 * Import giao dịch từ Excel
 */
exports.importTransactions = async (req, res) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  if (!req.file) return res.status(400).json({ message: "Thiếu file Excel" });

  const allowCreateCategory =
    String(req.body.allowCreateCategory) === "true";

  const filePath = req.file.path;

  try {
    const { rows, errors } = parseTransactionExcel(filePath);

    let successCount = 0;
    const importErrors = [...errors];
    const missingCategoriesMap = new Map();

    for (const row of rows) {
      try {
        const type = row.type; // income | expense (đã chuẩn hóa)

const categoryNameNormalized = row.categoryName.trim().toLowerCase();

    let category = await Category.findOne({
      userId,
      type,
      name: { $regex: `^${categoryNameNormalized}$`, $options: "i" },
    });

        if (!category) {
          if (!allowCreateCategory) {
            const key = `${row.categoryName}-${type}`;
            if (!missingCategoriesMap.has(key)) {
              missingCategoriesMap.set(key, {
                name: row.categoryName,
                type,
              });
            }
            continue;
          }

          category = await Category.create({
            userId,
            name: row.categoryName,
            type,
          });
        }

        await Transaction.create({
          userId,
          type,
          amount: row.amount,
          categoryId: category._id,
          date: row.date,
          note: row.note,
        });

        successCount++;
      } catch (err) {
        importErrors.push({
          rowIndex: row.rowIndex,
          message: err.message,
        });
      }
    }

    if (missingCategoriesMap.size > 0 && !allowCreateCategory) {
      return res.status(409).json({
        message: "Thiếu danh mục",
        missingCategories: Array.from(missingCategoriesMap.values()),
        imported: successCount,
      });
    }

    return res.json({
      successCount,
      errorCount: importErrors.length,
      errors: importErrors,
    });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  } finally {
    fs.unlink(filePath, () => {});
  }
};

/**
 * PATCH /transactions/:id
 */
exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;

    const existing = await Transaction.findOne({ _id: id, userId });
    if (!existing) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (!isCurrentMonth(existing.date)) {
      return res.status(403).json({
        message: "Giao dịch tháng trước đã bị khóa, không thể chỉnh sửa",
      });
    }

    const { type, amount, categoryId, date, note } = req.body;

    if (categoryId) {
      if (!type) {
        return res.status(400).json({
          message: "Thiếu loại giao dịch khi cập nhật danh mục",
        });
      }

      const category = await Category.findOne({ _id: categoryId, userId });
      if (!category) {
        return res.status(400).json({ message: "Danh mục không tồn tại" });
      }

      if (category.type !== type) {
        return res.status(400).json({
          message: "Danh mục không phù hợp với loại giao dịch (Thu/Chi)",
        });
      }
    }

    const updateData = {
      ...(type && { type }),
      ...(amount !== undefined && { amount }),
      ...(categoryId && { categoryId }),
      ...(date && { date }),
      ...(note !== undefined && { note }),
    };

    const doc = await Transaction.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true }
    ).populate("categoryId", "name");

    return res.json({ data: toClient(doc) });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
};

/**
 * DELETE /transactions/:id
 */
exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;

    const existing = await Transaction.findOne({ _id: id, userId });
    if (!existing) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (!isCurrentMonth(existing.date)) {
      return res.status(403).json({
        message: "Giao dịch tháng trước đã bị khóa, không thể xóa",
      });
    }

    await Transaction.deleteOne({ _id: id, userId });
    return res.json({ data: { ok: true } });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
};

/**
 * GET /transactions/:id
 */
exports.getTransactionById = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const doc = await Transaction.findOne({
      _id: req.params.id,
      userId,
    }).populate("categoryId", "name");

    if (!doc) return res.status(404).json({ message: "Not found" });

    return res.json({ data: toClient(doc) });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
};
