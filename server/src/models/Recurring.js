const mongoose = require("mongoose");

const recurringSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: "" },

    frequency: { 
      type: String, 
      enum: ["daily", "weekly", "monthly", "yearly"], 
      required: true, 
      index: true 
    },

    startDate: { type: Date, required: true },
    endDate: { type: Date },

    nextRun: { type: Date, required: true, index: true },

    // ⭐ THÊM 2 TRƯỜNG QUAN TRỌNG
    lastRun: { type: Date }, 
    runCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ⭐ Đảm bảo nextRun luôn >= startDate
recurringSchema.pre("validate", function (next) {
  if (this.startDate && (!this.nextRun || this.nextRun < this.startDate)) {
    this.nextRun = this.startDate;
  }
  next();
});

module.exports = mongoose.model("Recurring", recurringSchema);
