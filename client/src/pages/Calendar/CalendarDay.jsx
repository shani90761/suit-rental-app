import React, { useState } from 'react';
import { format } from 'date-fns';

const CalendarDay = ({ day, dayRentals, isToday, isSelected, onClick, getDateType }) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!day) {
    return (
      <div style={{
        background: '#F8FAFC',
        minHeight: '100px',
        padding: '8px'
      }} />
    );
  }

  const eventTypeColors = {
    pickup: '#0891B2',
    event: '#D4AF37',
    return: '#D97706'
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isSelected ? '#F0F9FF' : isToday ? '#FEF3C7' : 'white',
        minHeight: '100px',
        padding: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: isToday ? '2px solid #D4AF37' : isSelected ? '2px solid #0891B2' : 'none',
        transform: isHovered ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isHovered ? '0 4px 8px rgba(0, 0, 0, 0.1)' : 'none'
      }}
    >
      {/* Day Number */}
      <div style={{
        fontSize: '14px',
        fontWeight: isToday ? '700' : '600',
        color: isToday ? '#D4AF37' : '#1E293B',
        marginBottom: '6px',
        fontFamily: 'Segoe UI'
      }}>
        {format(day, 'd')}
      </div>

      {/* Events */}
      {dayRentals.length > 0 && (
        <div style={{ display: 'grid', gap: '4px' }}>
          {dayRentals.slice(0, 3).map((rental) => {
            const type = getDateType(rental, day);
            const typeLabels = {
              pickup: 'איסוף',
              event: 'אירוע',
              return: 'החזרה'
            };

            return (
              <div
                key={rental._id + type}
                style={{
                  background: eventTypeColors[type],
                  padding: '4px 6px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: '600',
                  color: 'white',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontFamily: 'Segoe UI'
                }}
                title={`${rental.customer?.name} - ${typeLabels[type]}`}
              >
                {rental.customer?.name}
              </div>
            );
          })}
          {dayRentals.length > 3 && (
            <div style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#64748B',
              textAlign: 'center',
              marginTop: '2px',
              fontFamily: 'Segoe UI'
            }}>
              +{dayRentals.length - 3} נוספים
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarDay;
