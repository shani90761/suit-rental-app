const SKU = require('../models/SKU');
const SuitUnit = require('../models/SuitUnit');

// @desc    Get all SKUs with unit counts
// @route   GET /api/skus
const getAllSKUs = async (req, res) => {
  try {
    const { type, size, color } = req.query;
    
    // בניית פילטר
    const filter = {};
    if (type) filter.type = new RegExp(type, 'i');
    if (size) filter.size = size;
    if (color) filter.color = new RegExp(color, 'i');
    
    const skus = await SKU.find(filter).sort({ type: 1, size: 1 });
    
    // הוספת מידע על יחידות לכל SKU
    const skusWithUnits = await Promise.all(
      skus.map(async (sku) => {
        const units = await SuitUnit.find({ sku: sku._id });
        const counts = {
          total: units.length,
          available: units.filter(u => u.status === 'available').length,
          rented: units.filter(u => u.status === 'rented').length,
          inRepair: units.filter(u => u.status === 'in_repair').length,
          cleaning: units.filter(u => u.status === 'cleaning').length,
          frozen: units.filter(u => u.status === 'frozen').length
        };
        return { ...sku.toObject(), units, unitCounts: counts };
      })
    );
    
    res.json(skusWithUnits);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת הקטלוג', error: error.message });
  }
};

// @desc    Get single SKU
// @route   GET /api/skus/:id
const getSKUById = async (req, res) => {
  try {
    const sku = await SKU.findById(req.params.id);
    
    if (!sku) {
      return res.status(404).json({ message: 'SKU לא נמצא' });
    }
    
    // הבאת היחידות של ה-SKU
    const units = await SuitUnit.find({ sku: sku._id });
    
    res.json({ ...sku.toObject(), units });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת SKU', error: error.message });
  }
};

// @desc    Create new SKU
// @route   POST /api/skus
const createSKU = async (req, res) => {
  try {
    const { type, size, color, brand, rentalPrice, image } = req.body;
    
    // בדיקה אם קיים כבר
    const exists = await SKU.findOne({ type, size, color });
    if (exists) {
      return res.status(400).json({ message: 'SKU עם פרטים אלה כבר קיים' });
    }
    
    const sku = await SKU.create({
      type,
      size,
      color,
      brand,
      rentalPrice,
      image
    });
    
    res.status(201).json(sku);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה ביצירת SKU', error: error.message });
  }
};

// @desc    Update SKU
// @route   PUT /api/skus/:id
const updateSKU = async (req, res) => {
  try {
    const sku = await SKU.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!sku) {
      return res.status(404).json({ message: 'SKU לא נמצא' });
    }
    
    res.json(sku);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בעדכון SKU', error: error.message });
  }
};

// @desc    Delete SKU
// @route   DELETE /api/skus/:id
const deleteSKU = async (req, res) => {
  try {
    // בדיקה אם יש יחידות מקושרות
    const unitsCount = await SuitUnit.countDocuments({ sku: req.params.id });
    if (unitsCount > 0) {
      return res.status(400).json({ 
        message: `לא ניתן למחוק SKU עם ${unitsCount} יחידות. מחק קודם את היחידות.` 
      });
    }
    
    const sku = await SKU.findByIdAndDelete(req.params.id);
    
    if (!sku) {
      return res.status(404).json({ message: 'SKU לא נמצא' });
    }
    
    res.json({ message: 'SKU נמחק בהצלחה' });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה במחיקת SKU', error: error.message });
  }
};

module.exports = {
  getAllSKUs,
  getSKUById,
  createSKU,
  updateSKU,
  deleteSKU
};
