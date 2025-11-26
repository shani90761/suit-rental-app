const express = require('express');
const router = express.Router();
const {
  getAllRentals,
  getActiveRentals,
  getTodayRentals,
  getRentalById,
  createRental,
  markAsPaid,
  returnItem,
  cancelRental,
  deleteRental,
  getCalendarData
} = require('../controllers/rentalController');

// GET /api/rentals/active - השכרות פעילות
router.get('/active', getActiveRentals);

// GET /api/rentals/today - אירועי היום
router.get('/today', getTodayRentals);

// GET /api/rentals/calendar - נתוני לוח שנה
router.get('/calendar', getCalendarData);

// GET /api/rentals - כל ההשכרות
router.get('/', getAllRentals);

// GET /api/rentals/:id - השכרה בודדת
router.get('/:id', getRentalById);

// POST /api/rentals - יצירת השכרה
router.post('/', createRental);

// PATCH /api/rentals/:id/pay - סימון כשולם
router.patch('/:id/pay', markAsPaid);

// PATCH /api/rentals/:id/return-item - החזרת פריט
router.patch('/:id/return-item', returnItem);

// PATCH /api/rentals/:id/cancel - ביטול השכרה
router.patch('/:id/cancel', cancelRental);

// DELETE /api/rentals/:id - מחיקת השכרה (רק מבוטלות)
router.delete('/:id', deleteRental);

module.exports = router;
