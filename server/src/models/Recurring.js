const mongoose = require('mongoose');

const RecurringSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scope: { type: String, enum: ['task', 'expense'], required: true, index: true },
    rule: { type: String, enum: ['daily', 'weekly', 'monthly'], required: true },
    template: { type: Object, required: true },
    nextRun: { type: Date, required: true, index: true },
    lastRun: { type: Date },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recurring', RecurringSchema);