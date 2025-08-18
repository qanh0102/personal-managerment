const Recurring = require('../models/Recurring');
const { runRecurringOnce } = require('../services/recurring.service');

const createRecurring = async (req, res) => {
  try {
    const { scope, rule, template, nextRun } = req.body;
    const doc = await Recurring.create({
      userId: req.userId,
      scope,
      rule,
      template,
      nextRun: new Date(nextRun),
      active: true
    });
    res.status(201).json({ data: doc });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const listRecurring = async (req, res) => {
  const items = await Recurring.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ data: items });
};

const updateRecurring = async (req, res) => {
  try {
    const doc = await Recurring.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: req.body },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: 'Không tìm thấy recurring' });
    res.json({ data: doc });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteRecurring = async (req, res) => {
  const doc = await Recurring.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!doc) return res.status(404).json({ message: 'Không tìm thấy recurring' });
  res.json({ message: 'Đã xoá recurring' });
};

const triggerRecurring = async (_req, res) => {
  const result = await runRecurringOnce();
  res.json({ message: 'Triggered', result });
};

module.exports = { createRecurring, listRecurring, updateRecurring, deleteRecurring, triggerRecurring };
