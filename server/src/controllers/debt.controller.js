const Debt = require("../models/Debt");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");
const dayjs = require("dayjs");

/**
 * 🔹 Tạo khoản vay / trả góp
 */
exports.createDebt = async (req, res) => {
  try {
    const userId = req.userId;
    const { type, title, totalAmount, months, startDate, note } = req.body;

    // 1. Tìm hoặc tạo category "Trả nợ / Trả góp"
    let category = await Category.findOne({
      userId,
      type: "expense",
      name: "Trả nợ",
    });

    if (!category) {
      category = await Category.create({
        userId,
        name: "Trả nợ",
        type: "expense",
      });
    }

    // 2. Tạo khoản vay
    const debt = await Debt.create({
      userId,
      type,
      title,
      totalAmount,
      months,
      startDate,
      note,
    });

    // 3. Chia tiền theo tháng
    const monthlyAmount = Math.round(totalAmount / months);

    // 4. Sinh giao dịch chi từng tháng
    for (let i = 0; i < months; i++) {
      const txDate = dayjs(startDate).add(i, "month").toDate();

      await Transaction.create({
        userId,
        type: "expense",
        amount: monthlyAmount,
        categoryId: category._id,
        debtId: debt._id,
        date: txDate,
        note: `${
          type === "loan" ? "Trả nợ" : "Trả góp"
        } ${title} - tháng ${i + 1}/${months}`,
      });
    }

    return res.status(201).json({
      message: "Tạo khoản vay / trả góp thành công",
      debt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Tạo khoản vay thất bại" });
  }
};

/**
 * 🔹 Danh sách khoản vay / trả góp
 */
exports.listDebts = async (req, res) => {
  const debts = await Debt.find({ userId: req.userId }).sort({
    createdAt: -1,
  });
  res.json(debts);
};

/**
 * 🔹 Xóa khoản vay / trả góp
 */
exports.deleteDebt = async (req, res) => {
  try {
    const debt = await Debt.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!debt) {
      return res.status(404).json({ message: "Không tìm thấy khoản vay" });
    }

    // Kiểm tra giao dịch đã khóa tháng trước chưa
    const lockedTx = await Transaction.findOne({
      debtId: debt._id,
      date: { $lt: dayjs().startOf("month").toDate() },
    });

    if (lockedTx) {
      return res.status(400).json({
        message: "Không thể xóa khoản vay vì có giao dịch đã bị khóa tháng",
      });
    }

    // Xóa giao dịch liên quan
    await Transaction.deleteMany({ debtId: debt._id });
    await debt.deleteOne();

    res.json({ message: "Đã xóa khoản vay và các giao dịch liên quan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Xóa khoản vay thất bại" });
  }
};
