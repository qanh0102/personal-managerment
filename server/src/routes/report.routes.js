const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');

const {
  getOverview,
  getCategorySummary,
  getTimeSeries,
  getSummary,
  getFlow,
  getBudgetUsage,
  getOverallBalance
} = require('../controllers/report.controller');

router.use(auth);

// Tổng quan thu/chi/balance trong khoảng from/to
router.get('/overview', getOverview);

// Pie chart: tổng theo danh mục (type=income|expense)
router.get('/category-sum', getCategorySummary);

// Line/Bar: theo mốc thời gian (granularity=day|month)
router.get('/timeseries', getTimeSeries);

// Tổng hợp thu/chi + top chi
router.get('/summary', getSummary);

// Dòng tiền theo thời gian
router.get('/flow', getFlow);

// ====================== BUDGET USAGE ======================
// So sánh ngân sách với chi tiêu theo tháng
// Query: ?month=YYYY-MM
router.get('/budget-usage', getBudgetUsage);

// ====================== OVERALL BALANCE (NEW) ======================
// Tổng số dư tích lũy của người dùng (toàn bộ lịch sử)
router.get('/overall-balance', getOverallBalance);

module.exports = router;
