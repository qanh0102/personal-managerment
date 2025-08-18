const Recurring = require('../models/Recurring');
const Task = require('../models/Task');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');

function addByRule(date, rule) {
  const d = new Date(date);
  if (rule === 'daily') d.setUTCDate(d.getUTCDate() + 1);
  if (rule === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  if (rule === 'monthly') d.setUTCMonth(d.getUTCMonth() + 1);
  return d;
}

async function materializeTask(userId, tpl) {
  // tpl: { title, description, priority, status, dueOffsetDays, tags }
  const payload = {
    userId,
    title: tpl.title || 'Recurring Task',
    description: tpl.description || '',
    priority: tpl.priority || 'medium',
    status: tpl.status || 'todo',
    tags: Array.isArray(tpl.tags) ? tpl.tags : []
  };
  if (typeof tpl.dueOffsetDays === 'number') {
    const due = new Date();
    due.setUTCDate(due.getUTCDate() + tpl.dueOffsetDays);
    payload.dueDate = due;
  }
  return Task.create(payload);
}

async function materializeExpense(userId, tpl) {
  // tpl: { type, amount, categoryId, note, dateOffsetDays, attachmentUrl }
  const cat = await Category.findOne({ _id: tpl.categoryId, userId });
  if (!cat) throw new Error('Recurring template: categoryId invalid');
  if (cat.kind !== tpl.type) throw new Error('Recurring template: type mismatch');

  const payload = {
    userId,
    type: tpl.type,
    amount: Number(tpl.amount) || 0,
    categoryId: tpl.categoryId,
    note: tpl.note || 'Recurring',
    date: new Date(),
    attachmentUrl: tpl.attachmentUrl || ''
  };
  if (typeof tpl.dateOffsetDays === 'number') {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() + tpl.dateOffsetDays);
    payload.date = dt;
  }
  return Transaction.create(payload);
}

async function runRecurringOnce() {
  // Lấy các recurring đến hạn trong 1 phút trở lại (chống trễ) và active
  const now = new Date();
  const due = await Recurring.find({
    active: true,
    nextRun: { $lte: now }
  }).limit(50); // tránh tạo quá nhiều 1 lượt

  for (const r of due) {
    try {
      if (r.scope === 'task') {
        await materializeTask(r.userId, r.template);
      } else if (r.scope === 'expense') {
        await materializeExpense(r.userId, r.template);
      }
      r.lastRun = now;
      r.nextRun = addByRule(r.nextRun, r.rule);
      await r.save();
    } catch (e) {
      // Nếu lỗi, có thể ghi log hoặc tắt recurring để tránh lặp lỗi
      console.error('Recurring failed:', r._id.toString(), e.message);
      // r.active = false; await r.save();
    }
  }

  return { processed: due.length };
}

module.exports = { runRecurringOnce };
