const path = require('path');
require('dotenv').config({
  path: path.join(__dirname, '..', '.env'),
  override: true,
});

const app = require('./app'); 
const { connectDB } = require('./db/connect'); 
const cron = require('node-cron'); 
const { runRecurringOnce } = require('./services/recurring.service');

// 🔹 CHÚ THÍCH:
// Import job gửi email nhắc việc sắp đến hạn
const runTaskReminder = require('./jobs/taskReminder.job');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await connectDB();
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });

    // 🔹 CRON xử lý recurring (đã có)
    cron.schedule('*/5 * * * *', async () => {
      try {
        const r = await runRecurringOnce();
        if (r.processed > 0) {
          console.log('[CRON] Recurring processed:', r.processed);
        }
      } catch (e) {
        console.error('[CRON] Recurring error:', e.message);
      }
    });

    // 🔹 CHÚ THÍCH:
    // CRON gửi email nhắc việc – chạy 1 lần mỗi ngày lúc 08:00
    cron.schedule('0 8 * * *', async () => {
    // cron gửi email nhắc việc – chạy mỗi 1 phút (dùng để test)
    //cron.schedule('*/1 * * * *', async () => {
      try {
        await runTaskReminder();
        console.log('[CRON] Task reminder emails sent');
      } catch (e) {
        console.error('[CRON] Task reminder error:', e.message);
      }
    });

  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();
