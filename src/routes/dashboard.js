const express = require('express');
const router = express.Router();
const dash = require('../controllers/dashboardController');
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');

router.use(auth, permit('viewer', 'analyst', 'admin'));

router.get('/summary', dash.summary);
router.get('/category-breakdown', dash.categoryBreakdown);
router.get('/recent-activity', dash.recentActivity);
router.get('/monthly-trends', dash.monthlyTrends);

module.exports = router;
