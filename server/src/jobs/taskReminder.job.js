const Task = require('../models/Task');
const dayjs = require('dayjs');
const sendMail = require('../utils/sendMail');

// 🔹 CHÚ THÍCH:
// Các mốc nhắc việc (số ngày trước hạn)
const REMINDER_DAYS = [1, 3];

const runTaskReminder = async () => {
  const today = dayjs().startOf('day');

  // Lấy các task chưa hoàn thành và có hạn
  const tasks = await Task.find({
    status: { $ne: 'done' },
    dueDate: { $exists: true },
  }).populate('userId');

  for (const task of tasks) {
    const dueDate = dayjs(task.dueDate).startOf('day');
    const daysLeft = dueDate.diff(today, 'day');

    // Bỏ qua task đã quá hạn
    if (daysLeft < 0) continue;

    for (const d of REMINDER_DAYS) {
      // Nếu đến mốc nhắc và chưa gửi email
      if (daysLeft === d && !task.reminderSent.includes(d)) {
        await sendMail({
          to: task.userId.email,
          subject: 'Nhắc việc sắp đến hạn',
          html: `
            <p>Công việc <b>${task.title}</b> sẽ đến hạn sau <b>${d} ngày</b>.</p>
            <p>Hạn hoàn thành: ${dueDate.format('DD/MM/YYYY')}</p>
          `,
        });

        // Đánh dấu đã gửi email cho mốc này
        task.reminderSent.push(d);
        await task.save();
      }
    }
  }
};

module.exports = runTaskReminder;
