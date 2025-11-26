const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  getCustomerById,
  getCustomerRentals,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');

// GET /api/customers - רשימת לקוחות
router.get('/', getAllCustomers);

// GET /api/customers/:id - לקוח בודד
router.get('/:id', getCustomerById);

// GET /api/customers/:id/rentals - היסטוריית השכרות
router.get('/:id/rentals', getCustomerRentals);

// POST /api/customers - יצירת לקוח
router.post('/', createCustomer);

// PUT /api/customers/:id - עדכון לקוח
router.put('/:id', updateCustomer);

// DELETE /api/customers/:id - מחיקת לקוח
router.delete('/:id', deleteCustomer);

module.exports = router;
