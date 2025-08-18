const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const {
  getOverview,
  getCategorySummary,
  getTimeSeries,
  getSummary,
  getFlow
} = require('../controllers/report.controller');

router.use(auth);

// Tổng quan thu/chi/balance trong khoảng from/to
router.get('/overview', getOverview);

// Pie chart: tổng theo danh mục (type=income|expense)
router.get('/category-sum', getCategorySummary);

// Line/Bar: theo mốc thời gian (granularity=day|month)
router.get('/timeseries', getTimeSeries);

router.get('/summary', getSummary);
router.get('/flow', getFlow);

module.exports = router;
