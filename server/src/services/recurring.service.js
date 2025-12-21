const dayjs = require("dayjs");
const isSameOrBefore = require("dayjs/plugin/isSameOrBefore");

// ⭐ extend plugin so sánh ngày
dayjs.extend(isSameOrBefore);

const Recurring = require("../models/Recurring");
const Transaction = require("../models/Transaction");

/** Tính ngày tiếp theo */
function nextFrom(date, frequency) {
  const d = dayjs(date);
  switch (frequency) {
    case "daily":
      return d.add(1, "day").toDate();
    case "weekly":
      return d.add(1, "week").toDate();
    case "monthly":
      return d.add(1, "month").toDate();
    case "yearly":
      return d.add(1, "year").toDate();
    default:
      return d.add(1, "day").toDate();
  }
}

/**
 * Chạy recurring an toàn
 * - Mỗi recurring chỉ sinh 1 transaction / mỗi chu kỳ
 * - Không chạy lặp trong cùng 1 ngày
 * - Tự nhảy qua các kỳ bị bỏ lỡ
 *
 * @param {Date|null} fakeNow - dùng cho test, production để null
 */
async function runRecurringOnce(fakeNow = null) {
  const now = fakeNow ? dayjs(fakeNow) : dayjs();
  const startOfToday = now.startOf("day");

  // ⭐ chỉ lấy recurring tới hạn
  const dueList = await Recurring.find({
    nextRun: { $lte: now.toDate() },
    $or: [
      { endDate: { $exists: false } },
      { endDate: { $gte: now.toDate() } },
    ],
  });

  let processed = 0;

  for (const r of dueList) {
    // ⭐ nếu đã chạy trong ngày hôm nay → skip
    if (
      r.lastRunAt &&
      dayjs(r.lastRunAt).isSame(startOfToday, "day")
    ) {
      continue;
    }

    // ⭐ tạo transaction 1 lần duy nhất
    await Transaction.create({
      userId: r.userId,
      categoryId: r.categoryId,
      type: r.type,
      amount: r.amount,
      note: r.note && r.note.trim() !== "" ? r.note : "(Recurring)",
      date: now.toDate(),
    });

    // ⭐ đánh dấu đã chạy
    r.lastRunAt = now.toDate();

    // ⭐ tính nextRun mới (bỏ qua các kỳ đã trễ)
    let next = nextFrom(r.nextRun, r.frequency);
    while (dayjs(next).isSameOrBefore(now, "minute")) {
      next = nextFrom(next, r.frequency);
    }
    r.nextRun = next;

    await r.save();
    processed++;
  }

  return {
    processed,
    at: now.toISOString(),
  };
}

module.exports = {
  runRecurringOnce,
  nextFrom,
};
