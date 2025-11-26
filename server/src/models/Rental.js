const mongoose = require('mongoose');

// סכמה לפריט בהשכרה
const rentalItemSchema = new mongoose.Schema({
  // הפניה ליחידת חליפה
  suitUnit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SuitUnit',
    required: true
  },
  
  // מחיר הפריט (נשמר כי יכול להשתנות ב-SKU)
  price: {
    type: Number,
    required: true,
    min: 0
  },
  
  // סטטוס החזרה
  returnStatus: {
    type: String,
    enum: ['not_returned', 'returned', 'late'],
    default: 'not_returned'
  },
  
  // מתי הוחזר בפועל
  returnedAt: {
    type: Date,
    default: null
  },
  
  // מצב בהחזרה
  condition: {
    type: String,
    enum: ['good', 'needs_cleaning', 'needs_repair'],
    default: 'good'
  },
  
  // הערות על החזרה
  notes: {
    type: String,
    trim: true,
    default: ''
  }
});

const rentalSchema = new mongoose.Schema({
  // הפניה ללקוח
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'לקוח הוא שדה חובה']
  },
  
  // תאריך האירוע (היחיד שהמשתמש מזין)
  eventDate: {
    type: Date,
    required: [true, 'תאריך האירוע הוא שדה חובה']
  },
  
  // תאריך איסוף (מחושב אוטומטית: eventDate - 1)
  pickupDate: {
    type: Date
  },
  
  // תאריך החזרה (מחושב אוטומטית: eventDate + 1)
  returnDate: {
    type: Date
  },
  
  // פריטי ההשכרה
  items: [rentalItemSchema],
  
  // סכום כולל
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  
  // האם שולם
  paid: {
    type: Boolean,
    default: false
  },
  
  // מתי שולם
  paidAt: {
    type: Date,
    default: null
  },
  
  // סטטוס ההשכרה
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  
  // הערות כלליות
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// אינדקסים
rentalSchema.index({ customer: 1 });
rentalSchema.index({ eventDate: 1 });
rentalSchema.index({ status: 1 });
rentalSchema.index({ paid: 1 });
rentalSchema.index({ pickupDate: 1 });
rentalSchema.index({ returnDate: 1 });

// Pre-save hook - חישוב אוטומטי של תאריכי איסוף והחזרה
rentalSchema.pre('save', function(next) {
  if (this.eventDate) {
    const event = new Date(this.eventDate);
    
    // תאריך איסוף = יום לפני האירוע
    this.pickupDate = new Date(event);
    this.pickupDate.setDate(event.getDate() - 1);
    
    // תאריך החזרה = יום אחרי האירוע
    this.returnDate = new Date(event);
    this.returnDate.setDate(event.getDate() + 1);
  }
  next();
});

// Virtual - תרגום סטטוס לעברית
rentalSchema.virtual('statusHebrew').get(function() {
  const statusMap = {
    'active': 'פעיל',
    'completed': 'הושלם',
    'cancelled': 'בוטל'
  };
  return statusMap[this.status] || this.status;
});

// Virtual - מספר פריטים
rentalSchema.virtual('itemCount').get(function() {
  return this.items ? this.items.length : 0;
});

// Virtual - האם כל הפריטים הוחזרו
rentalSchema.virtual('allReturned').get(function() {
  if (!this.items || this.items.length === 0) return true;
  return this.items.every(item => item.returnStatus === 'returned');
});

rentalSchema.set('toJSON', { virtuals: true });
rentalSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Rental', rentalSchema);
