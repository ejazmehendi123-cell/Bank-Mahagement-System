const express = require('express');
const { getMonthlyAnalytics, getCategoryAnalytics, getSummary } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/summary',    getSummary);
router.get('/monthly',    getMonthlyAnalytics);
router.get('/categories', getCategoryAnalytics);

module.exports = router;
