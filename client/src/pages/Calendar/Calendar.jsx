import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Package, DollarSign } from 'lucide-react';
import { rentalsAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';
import { he } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import CalendarDay from './CalendarDay';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      
      const response = await rentalsAPI.getCalendar({
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      });
      setRentals(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת לוח השנה');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRentals();
  }, [currentDate]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  // Get all days in the month
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Add padding days for the first week
  const firstDayOfWeek = monthStart.getDay();
  const paddingDays = Array(firstDayOfWeek).fill(null);
  
  const allDays = [...paddingDays, ...daysInMonth];

  const getRentalsForDate = (date) => {
    if (!date) return [];
    
    return rentals.filter(rental => {
      const pickupDate = new Date(rental.pickupDate);
      const eventDate = new Date(rental.eventDate);
      const returnDate = new Date(rental.returnDate);
      
      return (
        isSameDay(date, pickupDate) ||
        isSameDay(date, eventDate) ||
        isSameDay(date, returnDate)
      );
    });
  };

  const getDateType = (rental, date) => {
    if (isSameDay(new Date(rental.pickupDate), date)) return 'pickup';
    if (isSameDay(new Date(rental.eventDate), date)) return 'event';
    if (isSameDay(new Date(rental.returnDate), date)) return 'return';
    return null;
  };

  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Calculate stats
  const monthStats = {
    totalEvents: rentals.length,
    pickups: rentals.filter(r => {
      const pickupDate = new Date(r.pickupDate);
      return pickupDate.getMonth() === currentDate.getMonth() && pickupDate.getFullYear() === currentDate.getFullYear();
    }).length,
    events: rentals.filter(r => {
      const eventDate = new Date(r.eventDate);
      return eventDate.getMonth() === currentDate.getMonth() && eventDate.getFullYear() === currentDate.getFullYear();
    }).length,
    revenue: rentals.reduce((sum, r) => sum + (r.totalPrice || 0), 0)
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '18px', color: '#64748B' }}>טוען...</div>
      </div>
    );
  }

  const weekDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
          לוח שנה
        </h1>
        <p style={{ fontSize: '16px', color: '#64748B', fontFamily: 'Segoe UI' }}>
          תצוגת אירועים, איסופים והחזרות
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        {/* Total Events */}
        <div style={{
          background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <CalendarIcon size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {monthStats.totalEvents}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>סה"כ אירועים</div>
        </div>

        {/* Pickups */}
        <div style={{
          background: 'linear-gradient(135deg, #0891B2 0%, #06B6D4 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <Package size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {monthStats.pickups}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>איסופים</div>
        </div>

        {/* Events */}
        <div style={{
          background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '24px', opacity: 0.9 }}>🎩</span>
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {monthStats.events}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>אירועים</div>
        </div>

        {/* Revenue */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <DollarSign size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              ₪{monthStats.revenue.toLocaleString()}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>הכנסות</div>
        </div>
      </div>

      {/* Month Navigation */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px 24px',
        marginBottom: '24px',
        border: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', fontFamily: 'Segoe UI', margin: 0 }}>
            {format(currentDate, 'MMMM yyyy', { locale: he })}
          </h2>
          <button
            onClick={handleToday}
            style={{
              padding: '8px 16px',
              background: '#F8FAFC',
              color: '#1E293B',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontFamily: 'Segoe UI'
            }}
            onMouseEnter={(e) => e.target.style.background = '#E2E8F0'}
            onMouseLeave={(e) => e.target.style.background = '#F8FAFC'}
          >
            היום
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handlePrevMonth}
            style={{
              padding: '10px',
              background: 'white',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.target.style.background = '#F8FAFC'}
            onMouseLeave={(e) => e.target.style.background = 'white'}
          >
            <ChevronRight size={20} style={{ color: '#1E293B' }} />
          </button>
          <button
            onClick={handleNextMonth}
            style={{
              padding: '10px',
              background: 'white',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.target.style.background = '#F8FAFC'}
            onMouseLeave={(e) => e.target.style.background = 'white'}
          >
            <ChevronLeft size={20} style={{ color: '#1E293B' }} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '16px 24px',
        marginBottom: '24px',
        border: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        gap: '32px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontFamily: 'Segoe UI' }}>
          <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#0891B2' }}></div>
          <span style={{ color: '#64748B' }}>איסוף</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontFamily: 'Segoe UI' }}>
          <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#D4AF37' }}></div>
          <span style={{ color: '#64748B' }}>אירוע</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontFamily: 'Segoe UI' }}>
          <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#D97706' }}></div>
          <span style={{ color: '#64748B' }}>החזרה</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        border: '1px solid #E2E8F0',
        marginBottom: selectedDate ? '24px' : '0'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', background: '#E2E8F0' }}>
          {/* Week Days Header */}
          {weekDays.map((day, index) => (
            <div
              key={index}
              style={{
                background: '#F8FAFC',
                padding: '12px',
                textAlign: 'center',
                fontWeight: '600',
                fontSize: '14px',
                color: '#1E293B',
                fontFamily: 'Segoe UI'
              }}
            >
              {day}
            </div>
          ))}

          {/* Calendar Days */}
          {allDays.map((day, index) => {
            const dayRentals = day ? getRentalsForDate(day) : [];
            const isToday = day && isSameDay(day, new Date());
            const isSelected = day && selectedDate && isSameDay(day, selectedDate);

            return (
              <CalendarDay
                key={index}
                day={day}
                dayRentals={dayRentals}
                isToday={isToday}
                isSelected={isSelected}
                onClick={() => day && setSelectedDate(day)}
                getDateType={getDateType}
              />
            );
          })}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid #E2E8F0'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', marginBottom: '20px', fontFamily: 'Segoe UI' }}>
            אירועים ב-{formatDate(selectedDate)}
          </h3>
          {getRentalsForDate(selectedDate).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>
              אין אירועים בתאריך זה
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {getRentalsForDate(selectedDate).map((rental) => {
                const type = getDateType(rental, selectedDate);
                const typeLabels = {
                  pickup: '📦 איסוף',
                  event: '🎩 אירוע',
                  return: '✅ החזרה',
                };
                const typeColors = {
                  pickup: '#0891B2',
                  event: '#D4AF37',
                  return: '#D97706'
                };
                
                return (
                  <div
                    key={rental._id + type}
                    style={{
                      padding: '16px',
                      background: '#F8FAFC',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${typeColors[type]}`,
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#F1F5F9'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#F8FAFC'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '18px' }}>{typeLabels[type]}</span>
                        <span style={{ fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                          {rental.customer?.name}
                        </span>
                      </div>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '600',
                        background: rental.paid ? '#D1FAE5' : '#FEE2E2',
                        color: rental.paid ? '#059669' : '#DC2626',
                        fontFamily: 'Segoe UI'
                      }}>
                        {rental.paid ? 'שולם' : 'לא שולם'}
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748B', display: 'grid', gap: '6px', fontFamily: 'Segoe UI' }}>
                      <div>תאריך אירוע: <strong style={{ color: '#1E293B' }}>{formatDate(rental.eventDate)}</strong></div>
                      <div>פריטים: <strong style={{ color: '#1E293B' }}>{rental.items?.length || 0} חליפות</strong></div>
                      <div style={{ color: '#D4AF37', fontWeight: '700', fontSize: '16px', marginTop: '4px' }}>
                        ₪{(rental.totalPrice || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Calendar;
