import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shirt, 
  Package, 
  ClipboardList, 
  CreditCard,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  AlertTriangle,
  DollarSign,
  CheckCircle,
  XCircle,
  Eye,
  RotateCcw
} from 'lucide-react';
import { Card, Button, Badge } from '../../components/common';
import { dashboardAPI, rentalsAPI } from '../../services/api';
import { formatDate, formatPrice } from '../../utils/helpers';
import ReturnItemModal from '../../components/ReturnItemModal';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [todayData, setTodayData] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedRental, setSelectedRental] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, todayRes, alertsRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getToday(),
          dashboardAPI.getAlerts()
        ]);
        setStats(statsRes.data);
        setTodayData(todayRes.data);
        setAlerts(alertsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleOpenReturnModal = async (rental) => {
    try {
      setShowReturnModal(true); // Open modal immediately to show loading state
      // Fetch full rental details with populated items
      const response = await rentalsAPI.getById(rental._id);
      setSelectedRental(response.data);
    } catch (error) {
      console.error('Error fetching rental details:', error);
      toast.error('שגיאה בטעינת פרטי ההשכרה');
      setShowReturnModal(false);
    }
  };

  const handleCloseReturnModal = () => {
    setShowReturnModal(false);
    setSelectedRental(null);
  };

  const handleReturnSuccess = () => {
    // Refresh data after successful return
    const fetchData = async () => {
      try {
        const [statsRes, todayRes, alertsRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getToday(),
          dashboardAPI.getAlerts()
        ]);
        setStats(statsRes.data);
        setTodayData(todayRes.data);
        setAlerts(alertsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchData();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ fontSize: '18px', color: '#64748B', fontFamily: 'Segoe UI' }}>טוען...</div>
      </div>
    );
  }

  const now = new Date();
  const timeString = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#1E293B', marginBottom: '0.5rem', fontWeight: '700' }}>דשבורד</h1>
        <p style={{ color: '#64748B', fontSize: '1rem' }}>סקירה כללית של המערכת - עודכן היום בשעה {timeString}</p>
      </div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <Link to="/rentals/new" style={{ flex: 1, textDecoration: 'none' }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              border: '2px solid #E2E8F0',
              cursor: 'pointer',
              transition: 'all 0.3s',
              textAlign: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#D4AF37';
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(212, 175, 55, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>➕</div>
              <div style={{ fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>השכרה חדשה</div>
              <div style={{ color: '#64748B', fontSize: '0.875rem' }}>הוסף הזמנה חדשה</div>
            </div>
          </Link>

          <Link to="/inventory" style={{ flex: 1, textDecoration: 'none' }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              border: '2px solid #E2E8F0',
              cursor: 'pointer',
              transition: 'all 0.3s',
              textAlign: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#D4AF37';
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(212, 175, 55, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👔</div>
              <div style={{ fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>הוסף חליפה</div>
              <div style={{ color: '#64748B', fontSize: '0.875rem' }}>הוסף למלאי</div>
            </div>
          </Link>

          <Link to="/rentals" style={{ flex: 1, textDecoration: 'none' }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              border: '2px solid #E2E8F0',
              cursor: 'pointer',
              transition: 'all 0.3s',
              textAlign: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#D4AF37';
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(212, 175, 55, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📥</div>
              <div style={{ fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>החזרת חליפות</div>
              <div style={{ color: '#64748B', fontSize: '0.875rem' }}>רשום החזרה</div>
            </div>
          </Link>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            borderTop: '4px solid #D4AF37',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ color: '#64748B', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>סך המלאי</span>
              <span style={{ fontSize: '2rem', opacity: '0.2' }}>👔</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>{stats?.totalUnits || 0}</div>
            <div style={{ fontSize: '0.875rem', color: '#059669' }}>↑ זמין לשימוש</div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            borderTop: '4px solid #059669',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ color: '#64748B', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>חליפות זמינות</span>
              <span style={{ fontSize: '2rem', opacity: '0.2' }}>✓</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>{stats?.availableUnits || 0}</div>
            <div style={{ fontSize: '0.875rem', color: '#059669' }}>{stats?.totalUnits ? Math.round((stats.availableUnits / stats.totalUnits) * 100) : 0}% מהמלאי זמין</div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            borderTop: '4px solid #D97706',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ color: '#64748B', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>השכרות פעילות</span>
              <span style={{ fontSize: '2rem', opacity: '0.2' }}>📦</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>{stats?.activeRentals || 0}</div>
            <div style={{ fontSize: '0.875rem', color: '#059669' }}>{todayData?.returns?.length || 0} החזרות היום</div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            borderTop: '4px solid #DC2626',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ color: '#64748B', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>תשלומים ממתינים</span>
              <span style={{ fontSize: '2rem', opacity: '0.2' }}>💰</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>{formatPrice(stats?.unpaidAmount || 0)}</div>
            <div style={{ fontSize: '0.875rem', color: '#059669' }}>{alerts?.unpaidRentals?.length || 0} לקוחות</div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* Today's Events */}
          <Card 
            title={<span>🎩 אירועים היום</span>}
            action={
              <Link to="/rentals">
                <Button variant="accent" size="sm">הצג הכל</Button>
              </Link>
            }
          >
            {/* Alert */}
            {todayData?.returns?.length > 0 && (
              <div style={{
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                border: '1px solid rgba(217, 119, 6, 0.2)',
                background: 'rgba(217, 119, 6, 0.05)',
                display: 'flex',
                alignItems: 'start',
                gap: '0.75rem',
                color: '#92400E'
              }}>
                <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>⚠️</span>
                <div>
                  <strong>שים לב!</strong> יש {todayData.returns.length} החזרות שאמורות להתבצע היום עד השעה 18:00
                </div>
              </div>
            )}

            {/* Events List */}
            {todayData?.events?.length > 0 || todayData?.pickups?.length > 0 ? (
              <div>
                {[...(todayData?.events || []), ...(todayData?.pickups || [])].slice(0, 3).map((rental) => (
                  <div key={rental._id} style={{
                    padding: '1rem',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#D4AF37';
                    e.currentTarget.style.background = 'rgba(212, 175, 55, 0.02)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0';
                    e.currentTarget.style.background = 'transparent';
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                      <div>
                        <div style={{ fontWeight: '700', color: '#1E293B', fontSize: '1.1rem' }}>
                          {rental.customer?.name}
                        </div>
                        <div style={{ color: '#64748B', fontSize: '0.875rem' }}>
                          {rental.customer?.phone}
                        </div>
                      </div>
                      <Badge variant={rental.paid ? 'success' : 'error'}>
                        {rental.paid ? '✓ שולם' : '✕ לא שולם'}
                      </Badge>
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                        📅 אירוע היום
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                        👔 {rental.items?.length || 0} חליפות
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                        📦 {formatDate(rental.pickupDate)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1E293B' }}>
                        {formatPrice(rental.totalPrice)}
                      </div>
                      <div>
                        {!rental.paid ? (
                          <Button variant="accent" size="sm">💰 סמן כשולם</Button>
                        ) : (
                          <Button variant="primary" size="sm">פרטים</Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#64748B', padding: '2rem' }}>אין אירועים היום</p>
            )}
          </Card>

          {/* Sidebar */}
          <div>
            {/* Pending Returns */}
            <Card title="📥 החזרות ממתינות" style={{ marginBottom: '1.5rem' }}>
              {todayData?.returns?.length > 0 || alerts?.lateReturns?.length > 0 ? (
                <div>
                  {alerts?.lateReturns?.slice(0, 2).map((rental) => (
                    <div key={rental._id} style={{
                      padding: '1rem',
                      border: '1px solid #FEE2E2',
                      borderRadius: '8px',
                      marginBottom: '1rem',
                      background: '#FEF2F2'
                    }}>
                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ fontWeight: '700', color: '#1E293B' }}>{rental.customer?.name}</div>
                        <div style={{ color: '#64748B', fontSize: '0.875rem' }}>{rental.customer?.phone}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                        <div style={{ color: '#DC2626' }}>⏰ איחור</div>
                        <div style={{ color: '#64748B' }}>👔 {rental.items?.length} חליפות</div>
                      </div>
                      <button
                        onClick={() => handleOpenReturnModal(rental)}
                        style={{
                          width: '100%',
                          padding: '8px 16px',
                          background: '#D4AF37',
                          color: '#1E293B',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          fontFamily: 'Segoe UI'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#F4D03F'}
                        onMouseLeave={(e) => e.target.style.background = '#D4AF37'}
                      >
                        🔄 החזר פריט
                      </button>
                    </div>
                  ))}
                  {todayData?.returns?.slice(0, 2).map((rental) => (
                    <div key={rental._id} style={{
                      padding: '1rem',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      marginBottom: '1rem'
                    }}>
                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ fontWeight: '700', color: '#1E293B' }}>{rental.customer?.name}</div>
                        <div style={{ color: '#64748B', fontSize: '0.875rem' }}>{rental.customer?.phone}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.875rem', color: '#64748B' }}>
                        <div>📅 להחזיר היום</div>
                        <div>👔 {rental.items?.length} חליפות</div>
                      </div>
                      <button
                        onClick={() => handleOpenReturnModal(rental)}
                        style={{
                          width: '100%',
                          padding: '8px 16px',
                          background: '#D4AF37',
                          color: '#1E293B',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          fontFamily: 'Segoe UI'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#F4D03F'}
                        onMouseLeave={(e) => e.target.style.background = '#D4AF37'}
                      >
                        🔄 החזר פריט
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#64748B', padding: '1rem' }}>אין החזרות ממתינות</p>
              )}
            </Card>

            {/* Inventory Summary */}
            <Card title="📊 סיכום מלאי">
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '1rem' }}>
                  סטטוס מלאי מהיר
                </p>
                <div style={{ textAlign: 'center', padding: '1rem', background: '#F8FAFC', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.5rem' }}>
                    {stats?.availableUnits || 0}/{stats?.totalUnits || 0}
                  </div>
                  <div style={{ color: '#64748B', fontSize: '0.875rem' }}>חליפות זמינות</div>
                </div>
              </div>
              <Link to="/inventory" style={{ textDecoration: 'none' }}>
                <Button variant="primary" style={{ width: '100%' }}>צפה במלאי המלא</Button>
              </Link>
            </Card>
          </div>
        </div>

        {/* Return Item Modal */}
        <ReturnItemModal
          isOpen={showReturnModal}
          onClose={handleCloseReturnModal}
          rental={selectedRental}
          onSuccess={handleReturnSuccess}
        />
    </div>
  );
};

export default Dashboard;
