const express = require('express');
const router = express.Router();
const {
  getStats,
  getToday,
  getAlerts
} = require('../controllers/dashboardController');

// GET /api/dashboard/stats - סטטיסטיקות
router.get('/stats', getStats);

// GET /api/dashboard/today - אירועי היום
router.get('/today', getToday);

// GET /api/dashboard/alerts - התראות
router.get('/alerts', getAlerts);

module.exports = router;
