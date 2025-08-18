const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["income", "expense"], required: true }, 
    icon: String,
  },
  { timestamps: true }
);

CategorySchema.index({ userId: 1, type: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Category", CategorySchema);
