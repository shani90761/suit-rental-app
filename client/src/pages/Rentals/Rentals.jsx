import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Plus, Search, Eye, CreditCard, XCircle, DollarSign, Calendar, Package, CheckCircle } from 'lucide-react';
import { rentalsAPI } from '../../services/api';
import { RENTAL_STATUS } from '../../constants';
import { formatDate } from '../../utils/helpers';

const Rentals = () => {
  const navigate = useNavigate();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const response = await rentalsAPI.getAll();
      setRentals(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת ההשכרות');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRentals();
  }, []);

  const handleMarkPaid = async (id) => {
    try {
      await rentalsAPI.markAsPaid(id);
      toast.success('ההשכרה סומנה כשולמה!');
      fetchRentals();
    } catch (error) {
      toast.error('שגיאה בעדכון התשלום');
    }
  };

  const handleCancelRental = async (id) => {
    if (!confirm('האם אתה בטוח שברצונך לבטל השכרה זו?')) return;
    
    try {
      await rentalsAPI.cancel(id);
      toast.success('ההשכרה בוטלה בהצלחה!');
      fetchRentals();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בביטול ההשכרה');
    }
  };

  // Filter rentals by status
  const filteredRentals = rentals.filter(rental => {
    const matchesSearch = rental.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || rental.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: rentals.length,
    active: rentals.filter(r => r.status === 'active').length,
    completed: rentals.filter(r => r.status === 'completed').length,
    totalRevenue: rentals.reduce((sum, r) => sum + (r.totalPrice || 0), 0),
    unpaidRevenue: rentals.filter(r => !r.paid && r.status === 'active').reduce((sum, r) => sum + (r.totalPrice || 0), 0)
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '18px', color: '#64748B' }}>טוען...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
          השכרות
        </h1>
        <p style={{ fontSize: '16px', color: '#64748B', fontFamily: 'Segoe UI' }}>
          ניהול השכרות וסטטוס תשלומים
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '20px', 
        marginBottom: '32px' 
      }}>
        {/* Total Rentals */}
        <div style={{
          background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <Package size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {stats.total}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>סה"כ השכרות</div>
        </div>

        {/* Active Rentals */}
        <div style={{
          background: 'linear-gradient(135deg, #0891B2 0%, #06B6D4 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <Calendar size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {stats.active}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>השכרות פעילות</div>
        </div>

        {/* Completed */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <CheckCircle size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              {stats.completed}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>הושלמו</div>
        </div>

        {/* Revenue */}
        <div style={{
          background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
          borderRadius: '12px',
          padding: '24px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <DollarSign size={24} style={{ opacity: 0.9 }} />
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
              ₪{stats.totalRevenue.toLocaleString()}
            </div>
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>
            הכנסות ({stats.unpaidRevenue > 0 ? `₪${stats.unpaidRevenue.toLocaleString()} ממתין` : 'הכל שולם'})
          </div>
        </div>
      </div>

      {/* Actions & Filters */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        {/* Left: New Rental Button */}
        <button
          onClick={() => navigate('/rentals/create')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 24px',
            background: '#1E293B',
            color: 'white',
            borderRadius: '8px',
            border: 'none',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontFamily: 'Segoe UI'
          }}
          onMouseEnter={(e) => e.target.style.background = '#334155'}
          onMouseLeave={(e) => e.target.style.background = '#1E293B'}
        >
          <Plus size={20} />
          השכרה חדשה
        </button>

        {/* Right: Search & Filter */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              fontSize: '14px',
              color: '#1E293B',
              cursor: 'pointer',
              outline: 'none',
              fontFamily: 'Segoe UI'
            }}
          >
            <option value="all">כל הסטטוסים</option>
            <option value="pending">ממתין</option>
            <option value="active">פעיל</option>
            <option value="completed">הושלם</option>
            <option value="cancelled">בוטל</option>
          </select>

          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                right: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#94A3B8' 
              }} 
            />
            <input
              type="text"
              placeholder="חיפוש לפי שם לקוח..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '10px 16px 10px 40px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                fontSize: '14px',
                width: '280px',
                outline: 'none',
                fontFamily: 'Segoe UI'
              }}
            />
          </div>
        </div>
      </div>

      {/* Rentals Grid */}
      {filteredRentals.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#F8FAFC',
          borderRadius: '12px',
          border: '2px dashed #E2E8F0'
        }}>
          <Package size={48} style={{ color: '#CBD5E1', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
            אין השכרות
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '20px', fontFamily: 'Segoe UI' }}>
            {searchQuery || statusFilter !== 'all' ? 'לא נמצאו תוצאות לחיפוש' : 'התחל על ידי יצירת השכרה חדשה'}
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/rentals/create')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: '#1E293B',
                color: 'white',
                borderRadius: '8px',
                border: 'none',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                fontFamily: 'Segoe UI'
              }}
            >
              <Plus size={18} />
              השכרה חדשה
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {filteredRentals.map((rental) => (
            <RentalCard
              key={rental._id}
              rental={rental}
              onView={() => navigate(`/rentals/${rental._id}`)}
              onMarkPaid={handleMarkPaid}
              onCancel={handleCancelRental}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Rental Card Component
const RentalCard = ({ rental, onView, onMarkPaid, onCancel }) => {
  const [isHovered, setIsHovered] = React.useState(false);
  
  const statusConfig = RENTAL_STATUS[rental.status] || { label: rental.status, color: 'gray' };
  
  const statusColors = {
    pending: { bg: '#FEF3C7', text: '#D97706' },
    active: { bg: '#DBEAFE', text: '#0891B2' },
    completed: { bg: '#D1FAE5', text: '#059669' },
    cancelled: { bg: '#FEE2E2', text: '#DC2626' }
  };

  const statusColor = statusColors[rental.status] || statusColors.pending;

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        border: '1px solid #E2E8F0',
        boxShadow: isHovered ? '0 8px 16px rgba(0, 0, 0, 0.1)' : '0 2px 4px rgba(0, 0, 0, 0.05)',
        transition: 'all 0.3s',
        cursor: 'pointer'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Right Side - Customer & Details */}
        <div style={{ flex: 1 }}>
          {/* Customer Name & Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <h3 style={{ 
              fontSize: '20px', 
              fontWeight: '700', 
              color: '#1E293B',
              fontFamily: 'Segoe UI',
              margin: 0
            }}>
              {rental.customer?.name || 'לקוח לא ידוע'}
            </h3>
            
            {/* Status Badge */}
            <span style={{
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '600',
              background: statusColor.bg,
              color: statusColor.text,
              fontFamily: 'Segoe UI'
            }}>
              {statusConfig.label}
            </span>

            {/* Payment Badge */}
            <span style={{
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '600',
              background: rental.paid ? '#D1FAE5' : '#FEE2E2',
              color: rental.paid ? '#059669' : '#DC2626',
              fontFamily: 'Segoe UI'
            }}>
              {rental.paid ? '💰 שולם' : '⏳ לא שולם'}
            </span>
          </div>

          {/* Dates Info */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '24px', 
            fontSize: '14px',
            color: '#64748B',
            fontFamily: 'Segoe UI'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={16} style={{ color: '#94A3B8' }} />
              <span style={{ color: '#94A3B8' }}>אירוע:</span>
              <strong style={{ color: '#1E293B' }}>{formatDate(rental.eventDate)}</strong>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#94A3B8' }}>איסוף:</span>
              <strong style={{ color: '#1E293B' }}>{formatDate(rental.pickupDate)}</strong>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#94A3B8' }}>החזרה:</span>
              <strong style={{ color: '#1E293B' }}>{formatDate(rental.returnDate)}</strong>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Package size={16} style={{ color: '#94A3B8' }} />
              <strong style={{ color: '#1E293B' }}>{rental.items?.length || 0} פריטים</strong>
            </div>
          </div>
        </div>

        {/* Left Side - Price & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginRight: '24px' }}>
          {/* Total Price */}
          <div style={{ textAlign: 'left' }}>
            <div style={{ 
              fontSize: '28px', 
              fontWeight: '700', 
              color: '#D4AF37',
              fontFamily: 'Segoe UI',
              marginBottom: '4px'
            }}>
              ₪{(rental.totalPrice || 0).toLocaleString()}
            </div>
            <div style={{ fontSize: '13px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>
              סה"כ מחיר
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={(e) => { e.stopPropagation(); onView(); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                background: 'white',
                color: '#1E293B',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => e.target.style.background = '#F8FAFC'}
              onMouseLeave={(e) => e.target.style.background = 'white'}
            >
              <Eye size={16} />
              צפה
            </button>

            {!rental.paid && rental.status === 'active' && (
              <button
                onClick={(e) => { e.stopPropagation(); onMarkPaid(rental._id); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  background: 'white',
                  color: '#059669',
                  border: '1px solid #D1FAE5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontFamily: 'Segoe UI'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#D1FAE5';
                  e.target.style.borderColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'white';
                  e.target.style.borderColor = '#D1FAE5';
                }}
              >
                <CreditCard size={16} />
                סמן כשולם
              </button>
            )}

            {rental.status === 'active' && (
              <button
                onClick={(e) => { e.stopPropagation(); onCancel(rental._id); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  background: 'white',
                  color: '#DC2626',
                  border: '1px solid #FEE2E2',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontFamily: 'Segoe UI'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#FEE2E2';
                  e.target.style.borderColor = '#DC2626';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'white';
                  e.target.style.borderColor = '#FEE2E2';
                }}
              >
                <XCircle size={16} />
                בטל
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rentals;
