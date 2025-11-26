const express = require('express');
const router = express.Router();
const {
  getAllSKUs,
  getSKUById,
  createSKU,
  updateSKU,
  deleteSKU
} = require('../controllers/skuController');

// GET /api/skus - רשימת כל ה-SKUs
router.get('/', getAllSKUs);

// GET /api/skus/:id - SKU בודד
router.get('/:id', getSKUById);

// POST /api/skus - יצירת SKU חדש
router.post('/', createSKU);

// PUT /api/skus/:id - עדכון SKU
router.put('/:id', updateSKU);

// DELETE /api/skus/:id - מחיקת SKU
router.delete('/:id', deleteSKU);

module.exports = router;
