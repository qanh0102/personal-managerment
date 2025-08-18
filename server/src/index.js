const path = require('path');
require('dotenv').config({
  path: path.join(__dirname, '..', '.env'),
  override: true,
});

const app = require('./app'); 
const { connectDB } = require('./db/connect'); 
const cron = require('node-cron'); 
const { runRecurringOnce } = require('./services/recurring.service');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await connectDB();
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });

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

  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();