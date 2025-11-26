const Customer = require('../models/Customer');
const Rental = require('../models/Rental');

// @desc    Get all customers
// @route   GET /api/customers
const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    
    let filter = {};
    if (search) {
      filter = {
        $or: [
          { name: new RegExp(search, 'i') },
          { phone: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') }
        ]
      };
    }
    
    const customers = await Customer.find(filter)
      .sort({ name: 1 });
    
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת הלקוחות', error: error.message });
  }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    
    if (!customer) {
      return res.status(404).json({ message: 'לקוח לא נמצא' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת הלקוח', error: error.message });
  }
};

// @desc    Get customer's rental history
// @route   GET /api/customers/:id/rentals
const getCustomerRentals = async (req, res) => {
  try {
    const rentals = await Rental.find({ customer: req.params.id })
      .populate({
        path: 'items.suitUnit',
        populate: { path: 'sku', select: 'type size color' }
      })
      .sort({ eventDate: -1 });
    
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת היסטוריית ההשכרות', error: error.message });
  }
};

// @desc    Create new customer
// @route   POST /api/customers
const createCustomer = async (req, res) => {
  try {
    const { name, phone, email, address, notes } = req.body;
    
    // בדיקה אם קיים לקוח עם אותו טלפון
    const exists = await Customer.findOne({ phone });
    if (exists) {
      return res.status(400).json({ message: 'לקוח עם מספר טלפון זה כבר קיים' });
    }
    
    const customer = await Customer.create({
      name,
      phone,
      email,
      address,
      notes
    });
    
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה ביצירת לקוח', error: error.message });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!customer) {
      return res.status(404).json({ message: 'לקוח לא נמצא' });
    }
    
    res.json(customer);
  } catch (error) {
    res.status(400).json({ message: 'שגיאה בעדכון הלקוח', error: error.message });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
const deleteCustomer = async (req, res) => {
  try {
    // בדיקה אם יש השכרות פעילות
    const activeRentals = await Rental.countDocuments({ 
      customer: req.params.id, 
      status: 'active' 
    });
    
    if (activeRentals > 0) {
      return res.status(400).json({ 
        message: 'לא ניתן למחוק לקוח עם השכרות פעילות' 
      });
    }
    
    const customer = await Customer.findByIdAndDelete(req.params.id);
    
    if (!customer) {
      return res.status(404).json({ message: 'לקוח לא נמצא' });
    }
    
    res.json({ message: 'לקוח נמחק בהצלחה' });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה במחיקת הלקוח', error: error.message });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  getCustomerRentals,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
