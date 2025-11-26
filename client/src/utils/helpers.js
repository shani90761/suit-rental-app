import { format, addDays, subDays, isToday, isTomorrow, isYesterday, parseISO } from 'date-fns';
import { he } from 'date-fns/locale';

// Format date to Hebrew display
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr, { locale: he });
};

// Format date with day name
export const formatDateWithDay = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'EEEE, d בMMMM yyyy', { locale: he });
};

// Get relative day text
export const getRelativeDay = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  
  if (isToday(d)) return 'היום';
  if (isTomorrow(d)) return 'מחר';
  if (isYesterday(d)) return 'אתמול';
  
  return formatDate(d);
};

// Calculate pickup and return dates from event date
export const calculateRentalDates = (eventDate) => {
  const event = typeof eventDate === 'string' ? parseISO(eventDate) : eventDate;
  return {
    pickupDate: subDays(event, 1),
    eventDate: event,
    returnDate: addDays(event, 1),
  };
};

// Format price to ILS
export const formatPrice = (amount) => {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Format phone number
export const formatPhone = (phone) => {
  if (!phone) return '';
  // Remove non-digits
  const digits = phone.replace(/\D/g, '');
  // Format as XXX-XXXXXXX
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return phone;
};

// Generate serial number
export const generateSerialNumber = (type, size, index) => {
  const typeCode = type.slice(0, 2).toUpperCase();
  const paddedIndex = String(index).padStart(3, '0');
  return `${typeCode}${size}-${paddedIndex}`;
};

// Get status badge class
export const getStatusBadgeClass = (status, type = 'unit') => {
  const baseClass = 'badge';
  
  if (type === 'unit') {
    switch (status) {
      case 'available': return `${baseClass} badge-available`;
      case 'rented': return `${baseClass} badge-rented`;
      case 'in_repair': return `${baseClass} badge-repair`;
      case 'cleaning': return `${baseClass} badge-cleaning`;
      case 'frozen': return `${baseClass} badge-frozen`;
      default: return baseClass;
    }
  }
  
  if (type === 'payment') {
    return status ? `${baseClass} badge-paid` : `${baseClass} badge-unpaid`;
  }
  
  return baseClass;
};

// Truncate text
export const truncate = (text, maxLength = 30) => {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};
