const express = require('express');
const router = express.Router();
const {
  getAllUnits,
  getUnitsBySKU,
  getUnitById,
  createUnit,
  updateUnit,
  updateUnitStatus,
  deleteUnit,
  getAvailableUnits
} = require('../controllers/unitController');

// GET /api/units/available - יחידות זמינות לתאריך
router.get('/available', getAvailableUnits);

// GET /api/units - כל היחידות
router.get('/', getAllUnits);

// GET /api/units/by-sku/:skuId - יחידות לפי SKU
router.get('/by-sku/:skuId', getUnitsBySKU);

// GET /api/units/:id - יחידה בודדת
router.get('/:id', getUnitById);

// POST /api/units - יצירת יחידה
router.post('/', createUnit);

// PUT /api/units/:id - עדכון יחידה
router.put('/:id', updateUnit);

// PATCH /api/units/:id/status - עדכון סטטוס
router.patch('/:id/status', updateUnitStatus);

// DELETE /api/units/:id - מחיקת יחידה
router.delete('/:id', deleteUnit);

module.exports = router;
