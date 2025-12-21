const mongoose = require("mongoose");

const DebtSchema = new mongoose.Schema(
  {
    // Người sở hữu khoản vay / trả góp
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Loại: vay nợ hoặc trả góp
    type: {
      type: String,
      enum: ["loan", "installment"],
      required: true,
    },

    // Tiêu đề khoản vay
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Tổng số tiền
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Số tháng trả
    months: {
      type: Number,
      required: true,
      min: 1,
    },

    // Ngày bắt đầu trả
    startDate: {
      type: Date,
      required: true,
    },

    // Ghi chú (vay ai / mua gì)
    note: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Debt", DebtSchema);
