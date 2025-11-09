const dayjs = require("dayjs");
const Recurring = require("../models/Recurring");
const Transaction = require("../models/Transaction");

function nextFrom(date, frequency) {
  const d = dayjs(date);
  switch (frequency) {
    case "daily":   return d.add(1, "day").toDate();
    case "weekly":  return d.add(1, "week").toDate();
    case "monthly": return d.add(1, "month").toDate();
    case "yearly":  return d.add(1, "year").toDate();
    default:        return d.add(1, "day").toDate();
  }
}

async function runRecurringOnce() {
  const now = dayjs();
  const dueList = await Recurring.find({
    nextRun: { $lte: now.toDate() },
    $or: [{ endDate: { $exists: false } }, { endDate: { $gte: now.toDate() } }],
  }).lean(false);

  let processed = 0;

  for (const r of dueList) {
    await Transaction.create({
      userId: r.userId,
      categoryId: r.categoryId,
      type: r.type,
      amount: r.amount,
      note: r.note || "(Recurring)",
      date: now.toDate(),
    });

    let next = nextFrom(r.nextRun, r.frequency);
    while (dayjs(next).isSameOrBefore(now)) {
      next = nextFrom(next, r.frequency);
    }
    r.nextRun = next;
    await r.save();
    processed++;
  }

  return { processed, at: now.toISOString() };
}

module.exports = { runRecurringOnce, nextFrom };
