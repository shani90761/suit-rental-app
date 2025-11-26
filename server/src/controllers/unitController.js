const SuitUnit = require('../models/SuitUnit');
const SKU = require('../models/SKU');
const Rental = require('../models/Rental');

// @desc    Get all units
// @route   GET /api/units
const getAllUnits = async (req, res) => {
  try {
    const { status, sku, condition } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (sku) filter.sku = sku;
    if (condition) filter.condition = condition;
    
    const units = await SuitUnit.find(filter)
      .populate('sku', 'type size color rentalPrice')
      .populate('currentRental', 'eventDate customer')
      .sort({ createdAt: -1 });
    
    res.json(units);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת היחידות', error: error.message });
  }
};

// @desc    Get units by SKU
// @route   GET /api/units/by-sku/:skuId
const getUnitsBySKU = async (req, res) => {
  try {
    const units = await SuitUnit.find({ sku: req.params.skuId })
      .populate('currentRental', 'eventDate returnDate customer')
      .sort({ serialNumber: 1 });
    
    res.json(units);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת היחידות', error: error.message });
  }
};

// @desc    Get single unit
// @route   GET /api/units/:id
const getUnitById = async (req, res) => {
  try {
    const unit = await SuitUnit.findById(req.params.id)
      .populate('sku')
      .populate({
        path: 'currentRental',
        populate: { path: 'customer', select: 'name phone' }
      });
    
    if (!unit) {
      return res.status(404).json({ message: 'יחידה לא נמצאה' });
    }
    
    res.json(unit);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת היחידה', error: error.message });
  }
};

// @desc    Create new unit
// @route   POST /api/units
const createUnit = async (req, res) => {
  try {
    const { sku, serialNumber, barcode, condition, purchaseDate, purchasePrice, notes } = req.body;
    
    // בדיקה ש-SKU קיים
    const skuExists = await SKU.findById(sku);
    if (!skuExists) {
      return res.status(404).json({ message: 'SKU לא נמצא' });
    }
    
    // בדיקה שמספר סידורי ייחודי
    const serialExists = await SuitUnit.findOne({ serialNumber });
    if (serialExists) {
      return res.status(400).json({ message: 'מספר סידורי כבר קיים' });
    }
    
    const unit = await SuitUnit.create({
      sku,
      serialNumber,
      barcode,
      condition: condition || 'excellent',
      purchaseDate,
      purchasePrice,
      notes,
      status: 'available'
    });
    
    const populatedUnit = await SuitUnit.findById(unit._id).populate('sku');
    
    res.status(201).json(populatedUnit);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה ביצירת יחידה', error: error.message });
  }
};

// @desc    Update unit
// @route   PUT /api/units/:id
const updateUnit = async (req, res) => {
  try {
    const unit = await SuitUnit.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('sku');
    
    if (!unit) {
      return res.status(404).json({ message: 'יחידה לא נמצאה' });
    }
    
    res.json(unit);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בעדכון היחידה', error: error.message });
  }
};

// @desc    Update unit status
// @route   PATCH /api/units/:id/status
const updateUnitStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const unit = await SuitUnit.findById(req.params.id);
    if (!unit) {
      return res.status(404).json({ message: 'יחידה לא נמצאה' });
    }
    
    // אם מושכר, לא ניתן לשנות סטטוס
    if (unit.status === 'rented' && status !== 'rented') {
      return res.status(400).json({ message: 'לא ניתן לשנות סטטוס של יחידה מושכרת' });
    }
    
    unit.status = status;
    if (notes) unit.notes = notes;
    
    // עדכון תאריכים רלוונטיים
    if (status === 'cleaning') {
      unit.lastCleaned = new Date();
    } else if (status === 'in_repair') {
      unit.lastRepair = new Date();
    }
    
    await unit.save();
    
    const populatedUnit = await SuitUnit.findById(unit._id).populate('sku');
    res.json(populatedUnit);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בעדכון סטטוס', error: error.message });
  }
};

// @desc    Delete unit
// @route   DELETE /api/units/:id
const deleteUnit = async (req, res) => {
  try {
    const unit = await SuitUnit.findById(req.params.id);
    
    if (!unit) {
      return res.status(404).json({ message: 'יחידה לא נמצאה' });
    }
    
    if (unit.status === 'rented') {
      return res.status(400).json({ message: 'לא ניתן למחוק יחידה מושכרת' });
    }
    
    await SuitUnit.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'יחידה נמחקה בהצלחה' });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה במחיקת היחידה', error: error.message });
  }
};

// @desc    Check availability for date range
// @route   GET /api/units/available
const getAvailableUnits = async (req, res) => {
  try {
    const { skuId, eventDate, startDate, endDate } = req.query;
    
    let pickupDate, returnDate;
    
    // תמיכה בשני מצבים: eventDate או startDate+endDate
    if (startDate && endDate) {
      pickupDate = new Date(startDate);
      returnDate = new Date(endDate);
    } else if (eventDate) {
      const event = new Date(eventDate);
      pickupDate = new Date(event);
      pickupDate.setDate(event.getDate() - 1);
      returnDate = new Date(event);
      returnDate.setDate(event.getDate() + 1);
    } else {
      return res.status(400).json({ message: 'יש לספק תאריך אירוע או טווח תאריכים' });
    }
    
    console.log('🔍 Checking availability for dates:', {
      pickupDate: pickupDate.toISOString(),
      returnDate: returnDate.toISOString()
    });
    
    // מציאת כל היחידות (לא רק available - כי חלק יכולות להיות rented אבל פנויות בתאריכים שלנו)
    let allUnitsQuery = {};
    if (skuId) {
      allUnitsQuery.sku = skuId;
    }
    
    const allUnits = await SuitUnit.find(allUnitsQuery)
      .populate('sku', 'type size color rentalPrice brand');
    
    console.log(`📦 Found ${allUnits.length} total units in system`);
    
    // מציאת יחידות שמושכרות בטווח התאריכים
    const conflictingRentals = await Rental.find({
      status: 'active',
      $or: [
        {
          $and: [
            { pickupDate: { $lte: returnDate } },
            { returnDate: { $gte: pickupDate } }
          ]
        }
      ]
    }).select('items pickupDate returnDate eventDate');
    
    console.log(`⚠️ Found ${conflictingRentals.length} conflicting rentals`);
    
    const rentedUnitIds = new Set(
      conflictingRentals.flatMap(r => 
        r.items.map(item => item.suitUnit.toString())
      )
    );
    
    console.log(`🚫 Rented unit IDs:`, Array.from(rentedUnitIds));
    
    // סינון יחידות זמינות
    const availableUnits = allUnits.filter(unit => {
      // יחידה זמינה אם:
      // 1. היא במצב available או rented (אם rented, אולי פנויה בתאריכים שלנו)
      // 2. היא לא ברשימת היחידות המושכרות בתאריכים שלנו
      const isNotRentedInPeriod = !rentedUnitIds.has(unit._id.toString());
      const isInGoodStatus = ['available', 'rented'].includes(unit.status);
      
      return isNotRentedInPeriod && isInGoodStatus;
    });
    
    console.log(`✅ Available units: ${availableUnits.length}`);
    
    // מיון לפי שימוש (מעדיפים יחידות פחות משומשות)
    availableUnits.sort((a, b) => (a.usageCount || 0) - (b.usageCount || 0));
    
    res.json(availableUnits);
  } catch (error) {
    console.error('❌ Error in getAvailableUnits:', error);
    res.status(500).json({ message: 'שגיאה בבדיקת זמינות', error: error.message });
  }
};

module.exports = {
  getAllUnits,
  getUnitsBySKU,
  getUnitById,
  createUnit,
  updateUnit,
  updateUnitStatus,
  deleteUnit,
  getAvailableUnits
};
