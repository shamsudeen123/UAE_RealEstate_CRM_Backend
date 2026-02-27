const express = require('express');
const router = express.Router();
const {
  getKPIs, getDealTrend, getPropertiesByType, getRecentDeals,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/kpis', getKPIs);
router.get('/deal-trend', getDealTrend);
router.get('/properties-by-type', getPropertiesByType);
router.get('/recent-deals', getRecentDeals);

module.exports = router;
