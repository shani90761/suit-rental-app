const mongoose = require('mongoose');

const suitUnitSchema = new mongoose.Schema({
  // הפניה ל-SKU
  sku: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SKU',
    required: [true, 'SKU הוא שדה חובה']
  },
  
  // מספר סידורי ייחודי (למשל: SH42-001)
  serialNumber: {
    type: String,
    required: [true, 'מספר סידורי הוא שדה חובה'],
    unique: true,
    trim: true
  },
  
  // ברקוד (אופציונלי לסריקה)
  barcode: {
    type: String,
    trim: true,
    default: ''
  },
  
  // סטטוס היחידה
  status: {
    type: String,
    enum: ['available', 'rented', 'in_repair', 'cleaning', 'frozen'],
    default: 'available'
  },
  
  // הפניה להשכרה פעילה (אם מושכר)
  currentRental: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rental',
    default: null
  },
  
  // מצב פיזי של החליפה
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'excellent'
  },
  
  // מספר פעמים שהושכר
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // תאריך ניקוי אחרון
  lastCleaned: {
    type: Date,
    default: null
  },
  
  // תאריך תיקון אחרון
  lastRepair: {
    type: Date,
    default: null
  },
  
  // מידע רכישה
  purchaseDate: {
    type: Date,
    default: null
  },
  
  purchasePrice: {
    type: Number,
    default: 0,
    min: 0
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
suitUnitSchema.index({ sku: 1, status: 1 });
suitUnitSchema.index({ status: 1 });

// Virtual - תרגום סטטוס לעברית
suitUnitSchema.virtual('statusHebrew').get(function() {
  const statusMap = {
    'available': 'זמין',
    'rented': 'מושכר',
    'in_repair': 'בתיקון',
    'cleaning': 'בניקוי',
    'frozen': 'מוקפא'
  };
  return statusMap[this.status] || this.status;
});

// Virtual - תרגום מצב לעברית
suitUnitSchema.virtual('conditionHebrew').get(function() {
  const conditionMap = {
    'excellent': 'מצוין',
    'good': 'טוב',
    'fair': 'סביר',
    'poor': 'גרוע'
  };
  return conditionMap[this.condition] || this.condition;
});

suitUnitSchema.set('toJSON', { virtuals: true });
suitUnitSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SuitUnit', suitUnitSchema);
