const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  // שם מלא
  name: {
    type: String,
    required: [true, 'שם הלקוח הוא שדה חובה'],
    trim: true
  },
  
  // טלפון ראשי
  phone: {
    type: String,
    required: [true, 'מספר טלפון הוא שדה חובה'],
    trim: true
  },
  
  // אימייל (אופציונלי)
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ''
  },
  
  // כתובת (אופציונלי)
  address: {
    type: String,
    trim: true,
    default: ''
  },
  
  // הערות על הלקוח
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  
  // מספר השכרות כולל (יתעדכן אוטומטית)
  totalRentals: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// אינדקסים
customerSchema.index({ phone: 1 });
customerSchema.index({ name: 'text' }); // חיפוש טקסט

customerSchema.set('toJSON', { virtuals: true });
customerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Customer', customerSchema);
