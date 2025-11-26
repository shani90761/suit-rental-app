const Rental = require('../models/Rental');
const SuitUnit = require('../models/SuitUnit');
const SKU = require('../models/SKU');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
const getStats = async (req, res) => {
  try {
    // סה"כ חליפות במלאי
    const totalUnits = await SuitUnit.countDocuments();
    
    // חליפות זמינות - חליפות שלא בהשכרה פעילה כרגע
    const now = new Date();
    
    // מצא את כל ההשכרות הפעילות (שהחליפות עדיין לא הוחזרו)
    const activeRentals = await Rental.find({
      status: 'active',
      'items.returnStatus': { $ne: 'returned' }
    }).select('items pickupDate returnDate');
    
    // אסוף את כל ה-unit IDs שנמצאים בהשכרה (טרם הוחזרו)
    const rentedUnitIds = new Set();
    activeRentals.forEach(rental => {
      // רק אם עברה תאריך האיסוף (ההשכרה התחילה)
      if (rental.pickupDate <= now) {
        rental.items.forEach(item => {
          if (item.suitUnit && item.returnStatus !== 'returned') {
            rentedUnitIds.add(item.suitUnit.toString());
          }
        });
      }
    });
    
    // חשב חליפות זמינות = סה"כ חליxxx - חליפות שטרם הוחזרו
    const availableUnits = totalUnits - rentedUnitIds.size;
    
    // מספר ההשכרות הפעילות
    const activeRentalsCount = activeRentals.length;
    
    // סכום לא שולם
    const unpaidRentals = await Rental.aggregate([
      { $match: { paid: false, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const unpaidAmount = unpaidRentals[0]?.total || 0;
    
    // הכנסות החודש
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const monthlyRevenue = await Rental.aggregate([
      { 
        $match: { 
          paid: true, 
          paidAt: { $gte: startOfMonth },
          status: { $ne: 'cancelled' }
        } 
      },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    
    res.json({
      totalUnits,
      availableUnits,
      activeRentals: activeRentalsCount,
      unpaidAmount,
      monthlyRevenue: monthlyRevenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת סטטיסטיקות', error: error.message });
  }
};

// @desc    Get today's events
// @route   GET /api/dashboard/today
const getToday = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [pickups, events, returns] = await Promise.all([
      Rental.find({
        status: 'active',
        pickupDate: { $gte: today, $lt: tomorrow }
      })
        .populate('customer', 'name phone')
        .select('customer eventDate totalPrice paid items'),
      
      Rental.find({
        status: 'active',
        eventDate: { $gte: today, $lt: tomorrow }
      })
        .populate('customer', 'name phone')
        .select('customer eventDate totalPrice paid items'),
      
      Rental.find({
        status: 'active',
        returnDate: { $gte: today, $lt: tomorrow }
      })
        .populate('customer', 'name phone')
        .select('customer eventDate totalPrice paid items')
    ]);
    
    res.json({
      pickups,
      events,
      returns
    });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת אירועי היום', error: error.message });
  }
};

// @desc    Get alerts
// @route   GET /api/dashboard/alerts
const getAlerts = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // החזרות באיחור
    const lateReturns = await Rental.find({
      status: 'active',
      returnDate: { $lt: today }
    })
      .populate('customer', 'name phone')
      .select('customer eventDate returnDate items');
    
    // תשלומים שלא שולמו
    const unpaidRentals = await Rental.find({
      paid: false,
      status: { $ne: 'cancelled' }
    })
      .populate('customer', 'name phone')
      .select('customer eventDate totalPrice');
    
    // חליxxx שדורשות תחזוקה
    const maintenanceNeeded = await SuitUnit.find({
      status: { $in: ['in_repair', 'cleaning'] }
    })
      .populate('sku', 'type size color')
      .select('serialNumber status condition notes');
    
    res.json({
      lateReturns,
      unpaidRentals,
      maintenanceNeeded
    });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת התראות', error: error.message });
  }
};

module.exports = {
  getStats,
  getToday,
  getAlerts
};
