import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowRight, 
  Calendar, 
  User, 
  Package, 
  DollarSign, 
  CreditCard, 
  XCircle,
  CheckCircle,
  Edit,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { rentalsAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { RENTAL_STATUS } from '../../constants';
import ReturnItemModal from '../../components/ReturnItemModal';

const RentalDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);

  useEffect(() => {
    fetchRental();
  }, [id]);

  const fetchRental = async () => {
    try {
      setLoading(true);
      const response = await rentalsAPI.getById(id);
      setRental(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת פרטי ההשכרה');
      navigate('/rentals');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async () => {
    try {
      setActionLoading(true);
      await rentalsAPI.markAsPaid(id);
      toast.success('ההשכרה סומנה כשולמה!');
      fetchRental();
    } catch (error) {
      toast.error('שגיאה בעדכון התשלום');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRental = async () => {
    if (!confirm('האם אתה בטוח שברצונך לבטל השכרה זו?')) return;
    
    try {
      setActionLoading(true);
      await rentalsAPI.cancel(id);
      toast.success('ההשכרה בוטלה בהצלחה!');
      navigate('/rentals');
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בביטול ההשכרה');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('האם אתה בטוח? פעולה זו לא ניתנת לביטול!')) return;
    
    try {
      setActionLoading(true);
      await rentalsAPI.delete(id);
      toast.success('ההשכרה נמחקה בהצלחה');
      navigate('/rentals');
    } catch (error) {
      toast.error('שגיאה במחיקת ההשכרה');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '18px', color: '#64748B' }}>טוען...</div>
      </div>
    );
  }

  if (!rental) {
    return null;
  }

  const statusConfig = RENTAL_STATUS[rental.status] || { label: rental.status, color: 'gray' };
  const statusColors = {
    pending: { bg: '#FEF3C7', text: '#D97706' },
    active: { bg: '#DBEAFE', text: '#0891B2' },
    completed: { bg: '#D1FAE5', text: '#059669' },
    cancelled: { bg: '#FEE2E2', text: '#DC2626' }
  };
  const statusColor = statusColors[rental.status] || statusColors.pending;

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <button
            onClick={() => navigate('/rentals')}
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
            <ArrowRight size={20} style={{ color: '#1E293B' }} />
          </button>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#1E293B', marginBottom: '4px', fontFamily: 'Segoe UI' }}>
              פרטי השכרה
            </h1>
            <p style={{ fontSize: '16px', color: '#64748B', fontFamily: 'Segoe UI' }}>
              מספר השכרה: {rental._id}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {rental.status === 'active' && (
            <button
              onClick={() => setShowReturnModal(true)}
              disabled={actionLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                background: '#D4AF37',
                color: '#1E293B',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: actionLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => !actionLoading && (e.target.style.background = '#F4D03F')}
              onMouseLeave={(e) => !actionLoading && (e.target.style.background = '#D4AF37')}
            >
              <RotateCcw size={18} />
              החזר פריט
            </button>
          )}

          {!rental.paid && rental.status === 'active' && (
            <button
              onClick={handleMarkPaid}
              disabled={actionLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                background: '#059669',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: actionLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => !actionLoading && (e.target.style.background = '#10B981')}
              onMouseLeave={(e) => !actionLoading && (e.target.style.background = '#059669')}
            >
              <CreditCard size={18} />
              סמן כשולם
            </button>
          )}

          {rental.status === 'active' && (
            <button
              onClick={handleCancelRental}
              disabled={actionLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                background: '#DC2626',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: actionLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => !actionLoading && (e.target.style.background = '#EF4444')}
              onMouseLeave={(e) => !actionLoading && (e.target.style.background = '#DC2626')}
            >
              <XCircle size={18} />
              בטל השכרה
            </button>
          )}

          {rental.status === 'cancelled' && (
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                background: '#64748B',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: actionLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => !actionLoading && (e.target.style.background = '#94A3B8')}
              onMouseLeave={(e) => !actionLoading && (e.target.style.background = '#64748B')}
            >
              <Trash2 size={18} />
              מחק השכרה
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Left Column */}
        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Customer Info */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <User size={24} style={{ color: 'white' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                  {rental.customer?.name}
                </h3>
                <p style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>
                  לקוח
                </p>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>📞 טלפון:</span>
                <span style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                  {rental.customer?.phone}
                </span>
              </div>
              {rental.customer?.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>📧 אימייל:</span>
                  <span style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                    {rental.customer.email}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Rental Items */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Package size={24} style={{ color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                פריטים בהשכרה ({rental.items?.length || 0})
              </h3>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              {rental.items?.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                      {item.suitUnit?.sku?.type} {item.suitUnit?.sku?.color}
                    </span>
                    <span style={{ fontSize: '18px', fontWeight: '700', color: '#D4AF37', fontFamily: 'Segoe UI' }}>
                      ₪{(item.price || 0).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>
                    מידה: {item.suitUnit?.sku?.size} • מק"ט: {item.suitUnit?.serialNumber}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'grid', gap: '24px', height: 'fit-content' }}>
          {/* Status & Payment */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', marginBottom: '20px', fontFamily: 'Segoe UI' }}>
              סטטוס
            </h3>
            
            <div style={{ display: 'grid', gap: '16px' }}>
              {/* Rental Status */}
              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
                  סטטוס השכרה
                </div>
                <span style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: statusColor.bg,
                  color: statusColor.text,
                  fontFamily: 'Segoe UI'
                }}>
                  {statusConfig.label}
                </span>
              </div>

              {/* Payment Status */}
              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
                  סטטוס תשלום
                </div>
                <span style={{
                  display: 'inline-block',
                  padding: '6px 14px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: rental.paid ? '#D1FAE5' : '#FEE2E2',
                  color: rental.paid ? '#059669' : '#DC2626',
                  fontFamily: 'Segoe UI'
                }}>
                  {rental.paid ? '💰 שולם' : '⏳ לא שולם'}
                </span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid #E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <Calendar size={20} style={{ color: '#D4AF37' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                תאריכים
              </h3>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '6px', fontFamily: 'Segoe UI' }}>
                  📦 איסוף
                </div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                  {formatDate(rental.pickupDate)}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '6px', fontFamily: 'Segoe UI' }}>
                  🎩 אירוע
                </div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#D4AF37', fontFamily: 'Segoe UI' }}>
                  {formatDate(rental.eventDate)}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '6px', fontFamily: 'Segoe UI' }}>
                  ✅ החזרה
                </div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', fontFamily: 'Segoe UI' }}>
                  {formatDate(rental.returnDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div style={{
            background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
            borderRadius: '12px',
            padding: '24px',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <DollarSign size={20} />
              <h3 style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
                סיכום מחירים
              </h3>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', opacity: 0.9, fontFamily: 'Segoe UI' }}>
                <span>סה"כ פריטים:</span>
                <span>{rental.items?.length || 0}</span>
              </div>
              
              <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.2)', margin: '8px 0' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '18px', fontWeight: '600', fontFamily: 'Segoe UI' }}>סה"כ:</span>
                <span style={{ fontSize: '32px', fontWeight: '700', fontFamily: 'Segoe UI' }}>
                  ₪{(rental.totalPrice || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Return Item Modal */}
      <ReturnItemModal
        isOpen={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        rental={rental}
        onSuccess={fetchRental}
      />
    </div>
  );
};

export default RentalDetails;
