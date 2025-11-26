const mongoose = require('mongoose');

const skuSchema = new mongoose.Schema({
  // סוג החליפה
  type: {
    type: String,
    required: [true, 'סוג החליפה הוא שדה חובה'],
    trim: true
  },
  
  // מידה
  size: {
    type: String,
    required: [true, 'מידה היא שדה חובה'],
    trim: true
  },
  
  // צבע
  color: {
    type: String,
    required: [true, 'צבע הוא שדה חובה'],
    trim: true
  },
  
  // מותג (אופציונלי)
  brand: {
    type: String,
    trim: true,
    default: ''
  },
  
  // מחיר השכרה יומי
  rentalPrice: {
    type: Number,
    required: [true, 'מחיר השכרה הוא שדה חובה'],
    min: [0, 'מחיר לא יכול להיות שלילי']
  },
  
  // תמונה (נתיב מקומי)
  image: {
    type: String,
    default: ''
  }
}, {
  timestamps: true // createdAt, updatedAt
});

// אינדקס ייחודי - שילוב של סוג, מידה וצבע חייב להיות ייחודי
skuSchema.index({ type: 1, size: 1, color: 1 }, { unique: true });

// Virtual field - שם מלא של ה-SKU
skuSchema.virtual('displayName').get(function() {
  return `${this.type} ${this.color} - מידה ${this.size}`;
});

// הגדרה שה-virtuals יופיעו ב-JSON
skuSchema.set('toJSON', { virtuals: true });
skuSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SKU', skuSchema);
