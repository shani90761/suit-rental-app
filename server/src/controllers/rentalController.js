const Rental = require('../models/Rental');
const SuitUnit = require('../models/SuitUnit');
const Customer = require('../models/Customer');

// @desc    Get all rentals
// @route   GET /api/rentals
const getAllRentals = async (req, res) => {
  try {
    const { status, from, to, paid } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (paid !== undefined) filter.paid = paid === 'true';
    
    if (from || to) {
      filter.eventDate = {};
      if (from) filter.eventDate.$gte = new Date(from);
      if (to) filter.eventDate.$lte = new Date(to);
    }
    
    const rentals = await Rental.find(filter)
      .populate('customer', 'name phone')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku', select: 'type size color' }
      })
      .sort({ eventDate: -1 });
    
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת ההשכרות', error: error.message });
  }
};

// @desc    Get active rentals
// @route   GET /api/rentals/active
const getActiveRentals = async (req, res) => {
  try {
    const rentals = await Rental.find({ status: 'active' })
      .populate('customer', 'name phone')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku', select: 'type size color' }
      })
      .sort({ eventDate: 1 });
    
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת ההשכרות', error: error.message });
  }
};

// @desc    Get today's events (pickups, events, returns)
// @route   GET /api/rentals/today
const getTodayRentals = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [pickups, events, returns] = await Promise.all([
      // איסופים היום
      Rental.find({
        status: 'active',
        pickupDate: { $gte: today, $lt: tomorrow }
      }).populate('customer', 'name phone'),
      
      // אירועים היום
      Rental.find({
        status: 'active',
        eventDate: { $gte: today, $lt: tomorrow }
      }).populate('customer', 'name phone'),
      
      // החזרות היום
      Rental.find({
        status: 'active',
        returnDate: { $gte: today, $lt: tomorrow }
      }).populate('customer', 'name phone')
    ]);
    
    res.json({ pickups, events, returns });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת אירועי היום', error: error.message });
  }
};

// @desc    Get single rental
// @route   GET /api/rentals/:id
const getRentalById = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('customer')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku' }
      });
    
    if (!rental) {
      return res.status(404).json({ message: 'השכרה לא נמצאה' });
    }
    
    res.json(rental);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת ההשכרה', error: error.message });
  }
};

// @desc    Create new rental
// @route   POST /api/rentals
const createRental = async (req, res) => {
  try {
    const { customer, eventDate, items, totalPrice, paid, notes } = req.body;
    
    // בדיקה שהלקוח קיים
    const customerExists = await Customer.findById(customer);
    if (!customerExists) {
      return res.status(404).json({ message: 'לקוח לא נמצא' });
    }
    
    // חישוב תאריכי האיסוף וההחזרה
    const event = new Date(eventDate);
    const pickupDate = new Date(event);
    pickupDate.setDate(event.getDate() - 1);
    const returnDate = new Date(event);
    returnDate.setDate(event.getDate() + 1);
    
    console.log('🎯 Creating rental for dates:', {
      eventDate: event.toISOString(),
      pickupDate: pickupDate.toISOString(),
      returnDate: returnDate.toISOString()
    });
    
    // בדיקה שכל היחידות קיימות ולא מושכרות בתאריכים אלה
    for (const item of items) {
      const unit = await SuitUnit.findById(item.suitUnit);
      if (!unit) {
        return res.status(404).json({ message: `יחידה ${item.suitUnit} לא נמצאה` });
      }
      
      // בדיקה שהיחידה לא במצב תיקון או ניקוי
      if (unit.status === 'in_repair' || unit.status === 'cleaning' || unit.status === 'frozen') {
        return res.status(400).json({ 
          message: `יחידה ${unit.serialNumber} במצב ${unit.status} ולא ניתן להשכיר אותה` 
        });
      }
      
      // בדיקה שאין התנגשות עם השכרות קיימות
      const conflictingRental = await Rental.findOne({
        status: 'active',
        'items.suitUnit': item.suitUnit,
        $or: [
          {
            $and: [
              { pickupDate: { $lte: returnDate } },
              { returnDate: { $gte: pickupDate } }
            ]
          }
        ]
      });
      
      if (conflictingRental) {
        console.log('❌ Conflict found for unit:', unit.serialNumber);
        return res.status(400).json({ 
          message: `יחידה ${unit.serialNumber} כבר מושכרת בתאריכים אלה` 
        });
      }
    }
    
    // יצירת ההשכרה
    const rental = await Rental.create({
      customer,
      eventDate,
      items,
      totalPrice,
      paid,
      paidAt: paid ? new Date() : null,
      notes
    });
    
    console.log('✅ Rental created:', rental._id);
    
    // עדכון סטטוס היחידות ל-rented (רק אם הן available כרגע)
    for (const item of items) {
      const unit = await SuitUnit.findById(item.suitUnit);
      if (unit.status === 'available') {
        await SuitUnit.findByIdAndUpdate(item.suitUnit, {
          status: 'rented',
          currentRental: rental._id,
          $inc: { usageCount: 1 }
        });
      } else {
        // אם היא כבר rented, רק מעדכנים usageCount
        await SuitUnit.findByIdAndUpdate(item.suitUnit, {
          $inc: { usageCount: 1 }
        });
      }
    }
    
    // עדכון מספר השכרות של הלקוח
    await Customer.findByIdAndUpdate(customer, {
      $inc: { totalRentals: 1 }
    });
    
    const populatedRental = await Rental.findById(rental._id)
      .populate('customer')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku' }
      });
    
    res.status(201).json(populatedRental);
  } catch (error) {
    console.error('❌ Error creating rental:', error);
    res.status(400).json({ message: 'שגיאה ביצירת השכרה', error: error.message });
  }
};

// @desc    Mark rental as paid
// @route   PATCH /api/rentals/:id/pay
const markAsPaid = async (req, res) => {
  try {
    const rental = await Rental.findByIdAndUpdate(
      req.params.id,
      { paid: true, paidAt: new Date() },
      { new: true }
    ).populate('customer', 'name phone');
    
    if (!rental) {
      return res.status(404).json({ message: 'השכרה לא נמצאה' });
    }
    
    res.json(rental);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בעדכון תשלום', error: error.message });
  }
};

// @desc    Return item
// @route   PATCH /api/rentals/:id/return-item
const returnItem = async (req, res) => {
  try {
    const { itemId, condition, notes } = req.body;
    
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      return res.status(404).json({ message: 'השכרה לא נמצאה' });
    }
    
    // מציאת הפריט
    const item = rental.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'פריט לא נמצא' });
    }
    
    // עדכון הפריט
    item.returnStatus = 'returned';
    item.returnedAt = new Date();
    item.condition = condition || 'good';
    if (notes) item.notes = notes;
    
    // עדכון סטטוס היחידה
    let newStatus = 'available';
    if (condition === 'needs_cleaning') newStatus = 'cleaning';
    if (condition === 'needs_repair') newStatus = 'in_repair';
    
    await SuitUnit.findByIdAndUpdate(item.suitUnit, {
      status: newStatus,
      currentRental: null
    });
    
    // בדיקה אם כל הפריטים הוחזרו
    const allReturned = rental.items.every(i => i.returnStatus === 'returned');
    if (allReturned) {
      rental.status = 'completed';
    }
    
    await rental.save();
    
    const populatedRental = await Rental.findById(rental._id)
      .populate('customer')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku' }
      });
    
    res.json(populatedRental);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בהחזרת פריט', error: error.message });
  }
};

// @desc    Cancel rental
// @route   PATCH /api/rentals/:id/cancel
const cancelRental = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      return res.status(404).json({ message: 'השכרה לא נמצאה' });
    }
    
    if (rental.status === 'completed') {
      return res.status(400).json({ message: 'לא ניתן לבטל השכרה שהושלמה' });
    }
    
    // שחרור כל היחידות
    for (const item of rental.items) {
      await SuitUnit.findByIdAndUpdate(item.suitUnit, {
        status: 'available',
        currentRental: null,
        $inc: { usageCount: -1 }
      });
    }
    
    rental.status = 'cancelled';
    await rental.save();
    
    res.json({ message: 'ההשכרה בוטלה בהצלחה' });
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בביטול ההשכרה', error: error.message });
  }
};

// @desc    Delete rental (only cancelled rentals)
// @route   DELETE /api/rentals/:id
const deleteRental = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      return res.status(404).json({ message: 'השכרה לא נמצאה' });
    }
    
    if (rental.status !== 'cancelled') {
      return res.status(400).json({ message: 'ניתן למחוק רק השכרות שבוטלו' });
    }
    
    await Rental.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'ההשכרה נמחקה בהצלחה' });
  } catch (error) {
    res.status(400).json({ message: 'שגיאה במחיקת ההשכרה', error: error.message });
  }
};

// @desc    Get calendar data
// @route   GET /api/rentals/calendar
const getCalendarData = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate ו-endDate הם שדות חובה' });
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const rentals = await Rental.find({
      status: { $ne: 'cancelled' },
      $or: [
        { pickupDate: { $gte: start, $lte: end } },
        { eventDate: { $gte: start, $lte: end } },
        { returnDate: { $gte: start, $lte: end } }
      ]
    })
      .populate('customer', 'name phone')
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku', select: 'type color size' }
      })
      .select('customer eventDate pickupDate returnDate paid items status totalPrice');
    
    res.json(rentals);
  } catch (error) {
    console.error('Calendar error:', error);
    res.status(500).json({ message: 'שגיאה בטעינת נתוני לוח שנה', error: error.message });
  }
};

module.exports = {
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
};
