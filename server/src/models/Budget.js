const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },

    limitAmount: { type: Number, required: true, min: 0 },

    period: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' },

    startMonth: { type: String, required: true }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', BudgetSchema);
