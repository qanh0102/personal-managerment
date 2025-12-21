const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema(
  {
    // Người sở hữu giao dịch
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },

    // Loại giao dịch: thu hoặc chi
    type: { 
      type: String, 
      enum: ["income", "expense"], 
      required: true 
    },

    // Số tiền giao dịch
    amount: { 
      type: Number, 
      required: true, 
      min: 0 
    },

    // Danh mục thu/chi
    categoryId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Category", 
      required: true 
    },

    // Ghi chú
    note: { 
      type: String, 
      default: "" 
    },

    // Ngày giao dịch
    date: { 
      type: Date, 
      required: true 
    },

    // File đính kèm (nếu có)
    attachmentUrl: { 
      type: String, 
      default: "" 
    },

    // 🔹 CHÚ THÍCH:
    // Liên kết giao dịch này với khoản vay / trả góp
    // Chỉ có giá trị khi giao dịch được sinh tự động từ yêu cầu #4
    debtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Debt",
      default: null,
      index: true
    }
  },
  { timestamps: true }
);

// Index phục vụ truy vấn
TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ userId: 1, type: 1 });
TransactionSchema.index({ userId: 1, categoryId: 1 });
TransactionSchema.index({ debtId: 1 });

module.exports = mongoose.model("Transaction", TransactionSchema);
