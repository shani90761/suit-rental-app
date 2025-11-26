import { useState, useEffect } from 'react';
import { Plus, Search, Phone, Mail, Eye, Edit, Trash2, User, MapPin, Calendar } from 'lucide-react';
import { Card, Button, Badge, EmptyState, Modal, Input } from '../../components/common';
import { customersAPI } from '../../services/api';
import { formatPhone, formatDate, formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerRentals, setCustomerRentals] = useState([]);

  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customersAPI.getAll();
      setCustomers(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת הלקוחות');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      await customersAPI.create(customerForm);
      toast.success('לקוח נוסף בהצלחה!');
      setShowAddModal(false);
      setCustomerForm({ name: '', phone: '', email: '', address: '' });
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בהוספת לקוח');
    }
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    try {
      await customersAPI.update(selectedCustomer._id, customerForm);
      toast.success('לקוח עודכן בהצלחה!');
      setShowAddModal(false);
      setSelectedCustomer(null);
      setCustomerForm({ name: '', phone: '', email: '', address: '' });
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בעדכון לקוח');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק לקוח זה?')) return;
    
    try {
      await customersAPI.delete(id);
      toast.success('לקוח נמחק בהצלחה!');
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה במחיקת לקוח');
    }
  };

  const handleViewDetails = async (customer) => {
    try {
      setSelectedCustomer(customer);
      const response = await customersAPI.getRentals(customer._id);
      setCustomerRentals(response.data);
      setShowDetailsModal(true);
    } catch (error) {
      toast.error('שגיאה בטעינת פרטי הלקוח');
    }
  };

  const handleEditCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
    });
    setShowAddModal(true);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone.includes(searchQuery)
  );

  // Calculate stats
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.totalRentals > 0).length;
  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ fontSize: '18px', color: '#64748B', fontFamily: 'Segoe UI' }}>טוען...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#1E293B', marginBottom: '0.5rem', fontWeight: '700' }}>👥 לקוחות</h1>
        <p style={{ color: '#64748B', fontSize: '1rem' }}>ניהול לקוחות והיסטוריית השכרות</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #1E293B'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>סה"כ לקוחות</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B' }}>{totalCustomers}</div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #059669'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>לקוחות פעילים</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#059669' }}>{activeCustomers}</div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #D4AF37'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>סה"כ הכנסות</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B' }}>{formatPrice(totalRevenue)}</div>
        </div>
      </div>

      {/* Header Actions */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <Button icon={Plus} onClick={() => {
          setSelectedCustomer(null);
          setCustomerForm({ name: '', phone: '', email: '', address: '' });
          setShowAddModal(true);
        }}>
          הוסף לקוח חדש
        </Button>

        {/* Search */}
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} size={18} />
          <input
            type="text"
            placeholder="חיפוש לפי שם או טלפון..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              paddingRight: '40px',
              paddingLeft: '12px',
              paddingTop: '10px',
              paddingBottom: '10px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              outline: 'none',
              fontSize: '14px'
            }}
            onFocus={(e) => e.target.style.borderColor = '#D4AF37'}
            onBlur={(e) => e.target.style.borderColor = '#E2E8F0'}
          />
        </div>
      </div>

      {/* Customers Grid */}
      {filteredCustomers.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '4rem 2rem',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        }}>
          <User size={64} color="#E2E8F0" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1E293B', marginBottom: '0.5rem' }}>
            אין לקוחות במערכת
          </h3>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>התחל על ידי הוספת לקוח ראשון</p>
          <Button icon={Plus} onClick={() => setShowAddModal(true)}>
            הוסף לקוח
          </Button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredCustomers.map((customer) => (
            <div key={customer._id} style={{
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
              overflow: 'hidden',
              border: '1px solid #E2E8F0',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              {/* Card Header */}
              <div style={{
                padding: '1.5rem',
                background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
                color: 'white'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(212, 175, 55, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid rgba(212, 175, 55, 0.3)'
                  }}>
                    <User size={24} color="#D4AF37" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                      {customer.name}
                    </h3>
                    {customer.totalRentals > 0 && (
                      <Badge variant="gold" style={{ fontSize: '0.75rem' }}>
                        ⭐ לקוח פעיל
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '1.5rem' }}>
                {/* Contact Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                    <Phone size={16} />
                    <span>{formatPhone(customer.phone)}</span>
                  </div>
                  {customer.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                      <Mail size={16} />
                      <span>{customer.email}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
                      <MapPin size={16} />
                      <span>{customer.address}</span>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.75rem',
                  padding: '1rem',
                  background: '#F8FAFC',
                  borderRadius: '8px',
                  marginBottom: '1rem'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#1E293B', fontWeight: '700', fontSize: '1.5rem' }}>
                      {customer.totalRentals || 0}
                    </div>
                    <div style={{ color: '#64748B', fontSize: '0.75rem' }}>השכרות</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#D4AF37', fontWeight: '700', fontSize: '1.5rem' }}>
                      {formatPrice(customer.totalSpent || 0)}
                    </div>
                    <div style={{ color: '#64748B', fontSize: '0.75rem' }}>סה"כ</div>
                  </div>
                </div>

                {/* Last Rental */}
                {customer.lastRental && (
                  <div style={{
                    padding: '0.75rem',
                    background: 'rgba(212, 175, 55, 0.05)',
                    borderRadius: '8px',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.75rem' }}>
                      <Calendar size={14} />
                      <span>השכרה אחרונה: {formatDate(customer.lastRental)}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Eye}
                    onClick={() => handleViewDetails(customer)}
                  >
                    צפה
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Edit}
                    onClick={() => handleEditCustomer(customer)}
                  >
                    ערוך
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => handleDeleteCustomer(customer._id)}
                  >
                    מחק
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedCustomer(null);
          setCustomerForm({ name: '', phone: '', email: '', address: '' });
        }}
        title={selectedCustomer ? 'עריכת לקוח' : 'הוסף לקוח חדש'}
      >
        <form onSubmit={selectedCustomer ? handleUpdateCustomer : handleCreateCustomer} className="space-y-4">
          <Input
            label="שם מלא"
            required
            value={customerForm.name}
            onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
            placeholder="שם הלקוח"
          />

          <Input
            label="טלפון"
            type="tel"
            required
            value={customerForm.phone}
            onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
            placeholder="050-1234567"
          />

          <Input
            label="אימייל"
            type="email"
            value={customerForm.email}
            onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
            placeholder="example@mail.com"
          />

          <div>
            <label className="block text-sm font-medium text-primary-dark mb-1">כתובת</label>
            <textarea
              value={customerForm.address}
              onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
              rows="3"
              placeholder="כתובת מלאה"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => {
              setShowAddModal(false);
              setSelectedCustomer(null);
            }}>
              ביטול
            </Button>
            <Button type="submit">
              {selectedCustomer ? 'עדכן' : 'שמור'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Customer Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedCustomer(null);
          setCustomerRentals([]);
        }}
        title={`פרטי לקוח - ${selectedCustomer?.name || ''}`}
        size="lg"
      >
        {selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Customer Info */}
            <div style={{
              padding: '1rem',
              background: '#F8FAFC',
              borderRadius: '8px',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>שם</div>
                  <div style={{ fontWeight: '600', color: '#1E293B' }}>{selectedCustomer.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>טלפון</div>
                  <div style={{ fontWeight: '600', color: '#1E293B' }}>{formatPhone(selectedCustomer.phone)}</div>
                </div>
                {selectedCustomer.email && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>אימייל</div>
                    <div style={{ fontWeight: '600', color: '#1E293B' }}>{selectedCustomer.email}</div>
                  </div>
                )}
                {selectedCustomer.address && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>כתובת</div>
                    <div style={{ fontWeight: '600', color: '#1E293B' }}>{selectedCustomer.address}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Rentals History */}
            <div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1E293B', marginBottom: '1rem' }}>
                היסטוריית השכרות ({customerRentals.length})
              </h4>
              {customerRentals.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#64748B', padding: '2rem' }}>אין השכרות עדיין</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                  {customerRentals.map((rental) => (
                    <div key={rental._id} style={{
                      padding: '1rem',
                      background: 'white',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                        <div>
                          <div style={{ fontWeight: '600', color: '#1E293B' }}>
                            {formatDate(rental.eventDate)}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#64748B' }}>
                            {rental.items?.length || 0} פריטים
                          </div>
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#1E293B', fontSize: '1.125rem' }}>
                            {formatPrice(rental.totalPrice)}
                          </div>
                          <Badge variant={rental.paid ? 'success' : 'error'}>
                            {rental.paid ? 'שולם' : 'לא שולם'}
                          </Badge>
                        </div>
                      </div>
                      <Badge variant={
                        rental.status === 'completed' ? 'success' :
                        rental.status === 'active' ? 'info' :
                        rental.status === 'cancelled' ? 'error' : 'default'
                      }>
                        {rental.status === 'completed' && 'הושלם'}
                        {rental.status === 'active' && 'פעיל'}
                        {rental.status === 'cancelled' && 'בוטל'}
                        {rental.status === 'pending' && 'ממתין'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Customers;
