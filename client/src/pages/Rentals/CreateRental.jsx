import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Check, Search, User, Calendar as CalendarIcon, Package } from 'lucide-react';
import { customersAPI, unitsAPI, rentalsAPI } from '../../services/api';
import { calculateRentalDates, formatDate } from '../../utils/helpers';
import { toast } from 'react-hot-toast';

const CreateRental = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Customer, 2: Date, 3: Suits, 4: Confirm
  const [loading, setLoading] = useState(false);

  // Form Data
  const [customers, setCustomers] = useState([]);
  const [availableUnits, setAvailableUnits] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [eventDate, setEventDate] = useState('');
  const [rentalDates, setRentalDates] = useState(null);
  const [selectedUnits, setSelectedUnits] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  // Load customers
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await customersAPI.getAll();
        setCustomers(response.data);
      } catch (error) {
        toast.error('שגיאה בטעינת לקוחות');
      }
    };
    fetchCustomers();
  }, []);

  // Calculate dates when event date changes
  useEffect(() => {
    if (eventDate) {
      const dates = calculateRentalDates(new Date(eventDate));
      setRentalDates(dates);
    }
  }, [eventDate]);

  // Load available units for selected dates
  const loadAvailableUnits = async () => {
    if (!rentalDates) return;
    
    try {
      setLoading(true);
      const response = await unitsAPI.getAvailable({
        startDate: rentalDates.pickupDate.toISOString(),
        endDate: rentalDates.returnDate.toISOString(),
      });
      setAvailableUnits(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת חליפות זמינות');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (step === 1 && !selectedCustomer) {
      toast.error('יש לבחור לקוח');
      return;
    }
    if (step === 2 && !eventDate) {
      toast.error('יש לבחור תאריך אירוע');
      return;
    }
    if (step === 2) {
      await loadAvailableUnits();
    }
    if (step === 3 && selectedUnits.length === 0) {
      toast.error('יש לבחור לפחות חליפה אחת');
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const toggleUnitSelection = (unit) => {
    const isSelected = selectedUnits.find(u => u._id === unit._id);
    
    if (isSelected) {
      setSelectedUnits(selectedUnits.filter(u => u._id !== unit._id));
      setTotalPrice(totalPrice - unit.sku.rentalPrice);
    } else {
      setSelectedUnits([...selectedUnits, unit]);
      setTotalPrice(totalPrice + unit.sku.rentalPrice);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      const rentalData = {
        customer: selectedCustomer._id,
        eventDate: eventDate,
        items: selectedUnits.map(unit => ({
          suitUnit: unit._id,
          price: unit.sku.rentalPrice,
        })),
        totalPrice: totalPrice,
        paid: false,
      };

      await rentalsAPI.create(rentalData);
      toast.success('השכרה נוצרה בהצלחה!');
      navigate('/rentals');
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה ביצירת השכרה');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
          השכרה חדשה
        </h1>
        <p style={{ fontSize: '16px', color: '#64748B', fontFamily: 'Segoe UI' }}>
          מילוי פרטי השכרה בארבעה שלבים פשוטים
        </p>
      </div>

      {/* Progress Steps */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '32px',
        border: '1px solid #E2E8F0',
        marginBottom: '32px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {[
            { num: 1, label: 'בחירת לקוח', icon: User },
            { num: 2, label: 'תאריך אירוע', icon: CalendarIcon },
            { num: 3, label: 'בחירת חליפות', icon: Package },
            { num: 4, label: 'אישור', icon: Check },
          ].map((s, index) => {
            const Icon = s.icon;
            return (
              <div key={s.num} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '18px',
                    background: step >= s.num ? 'linear-gradient(135deg, #1E293B 0%, #334155 100%)' : '#F1F5F9',
                    color: step >= s.num ? 'white' : '#94A3B8',
                    transition: 'all 0.3s',
                    fontFamily: 'Segoe UI'
                  }}>
                    {step > s.num ? <Check size={24} /> : <Icon size={24} />}
                  </div>
                  <span style={{
                    fontSize: '14px',
                    marginTop: '12px',
                    color: step >= s.num ? '#1E293B' : '#94A3B8',
                    fontWeight: step === s.num ? '600' : '400',
                    fontFamily: 'Segoe UI'
                  }}>
                    {s.label}
                  </span>
                </div>
                {index < 3 && (
                  <div style={{
                    height: '3px',
                    flex: 1,
                    margin: '0 16px',
                    background: step > s.num ? '#1E293B' : '#E2E8F0',
                    transition: 'all 0.3s'
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '32px',
        border: '1px solid #E2E8F0',
        marginBottom: '24px',
        minHeight: '400px'
      }}>
        {step === 1 && (
          <CustomerSelection
            customers={customers}
            selectedCustomer={selectedCustomer}
            onSelect={setSelectedCustomer}
          />
        )}

        {step === 2 && (
          <DateSelection
            eventDate={eventDate}
            onDateChange={setEventDate}
            rentalDates={rentalDates}
          />
        )}

        {step === 3 && (
          <SuitSelection
            availableUnits={availableUnits}
            selectedUnits={selectedUnits}
            onToggle={toggleUnitSelection}
            loading={loading}
          />
        )}

        {step === 4 && (
          <Confirmation
            customer={selectedCustomer}
            eventDate={eventDate}
            rentalDates={rentalDates}
            selectedUnits={selectedUnits}
            totalPrice={totalPrice}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => navigate('/rentals')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 24px',
            background: 'white',
            color: '#1E293B',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontFamily: 'Segoe UI'
          }}
          onMouseEnter={(e) => e.target.style.background = '#F8FAFC'}
          onMouseLeave={(e) => e.target.style.background = 'white'}
        >
          <ArrowRight size={20} />
          ביטול
        </button>

        <div style={{ display: 'flex', gap: '12px' }}>
          {step > 1 && (
            <button
              onClick={handleBack}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: 'white',
                color: '#1E293B',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => e.target.style.background = '#F8FAFC'}
              onMouseLeave={(e) => e.target.style.background = 'white'}
            >
              <ArrowRight size={20} />
              חזור
            </button>
          )}
          {step < 4 ? (
            <button
              onClick={handleNext}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: '#1E293B',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => e.target.style.background = '#334155'}
              onMouseLeave={(e) => e.target.style.background = '#1E293B'}
            >
              המשך
              <ArrowLeft size={20} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: loading ? '#94A3B8' : '#059669',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Segoe UI'
              }}
              onMouseEnter={(e) => !loading && (e.target.style.background = '#10B981')}
              onMouseLeave={(e) => !loading && (e.target.style.background = '#059669')}
            >
              <Check size={20} />
              {loading ? 'יוצר...' : 'צור השכרה'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Step 1: Customer Selection
const CustomerSelection = ({ customers, selectedCustomer, onSelect }) => {
  const [search, setSearch] = useState('');
  const [hoveredId, setHoveredId] = useState(null);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '24px', fontFamily: 'Segoe UI' }}>
        בחר לקוח
      </h2>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <Search size={20} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
        <input
          type="text"
          placeholder="חיפוש לקוח לפי שם או טלפון..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px 12px 48px',
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '15px',
            outline: 'none',
            fontFamily: 'Segoe UI'
          }}
        />
      </div>

      {/* Customers List */}
      <div style={{ display: 'grid', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>
            לא נמצאו לקוחות
          </div>
        ) : (
          filtered.map(customer => {
            const isSelected = selectedCustomer?._id === customer._id;
            const isHovered = hoveredId === customer._id;
            
            return (
              <div
                key={customer._id}
                onClick={() => onSelect(customer)}
                onMouseEnter={() => setHoveredId(customer._id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  border: isSelected ? '2px solid #1E293B' : '1px solid #E2E8F0',
                  background: isSelected ? '#F0F9FF' : isHovered ? '#F8FAFC' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ fontWeight: '600', fontSize: '16px', color: '#1E293B', marginBottom: '4px', fontFamily: 'Segoe UI' }}>
                  {customer.name}
                </div>
                <div style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>
                  {customer.phone} {customer.email && `• ${customer.email}`}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// Step 2: Date Selection
const DateSelection = ({ eventDate, onDateChange, rentalDates }) => {
  // Get tomorrow's date as minimum
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '24px', fontFamily: 'Segoe UI' }}>
        בחר תאריך אירוע
      </h2>

      {/* Date Input */}
      <div style={{ marginBottom: '32px' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
          תאריך האירוע
        </label>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => onDateChange(e.target.value)}
          min={minDate}
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '15px',
            outline: 'none',
            fontFamily: 'Segoe UI'
          }}
        />
      </div>

      {/* Auto-calculated Dates */}
      {rentalDates && (
        <div style={{
          background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1E293B', marginBottom: '24px', fontFamily: 'Segoe UI' }}>
            תאריכים אוטומטיים:
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {/* Pickup */}
            <div style={{ textAlign: 'center', padding: '16px', background: 'white', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>📦 איסוף</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#0891B2', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
                {formatDate(rentalDates.pickupDate)}
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>יום לפני האירוע</div>
            </div>
            
            {/* Event */}
            <div style={{ textAlign: 'center', padding: '16px', background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)', borderRadius: '8px', border: '1px solid #D4AF37' }}>
              <div style={{ fontSize: '13px', color: '#92400E', marginBottom: '8px', fontFamily: 'Segoe UI' }}>🎩 אירוע</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#D4AF37', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
                {formatDate(rentalDates.eventDate)}
              </div>
              <div style={{ fontSize: '12px', color: '#92400E', fontFamily: 'Segoe UI' }}>יום האירוע</div>
            </div>
            
            {/* Return */}
            <div style={{ textAlign: 'center', padding: '16px', background: 'white', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>✅ החזרה</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#D97706', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
                {formatDate(rentalDates.returnDate)}
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>יום אחרי האירוע</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Step 3: Suit Selection
const SuitSelection = ({ availableUnits, selectedUnits, onToggle, loading }) => {
  const [hoveredId, setHoveredId] = useState(null);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <div style={{ fontSize: '18px', color: '#64748B', fontFamily: 'Segoe UI' }}>טוען חליפות זמינות...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', fontFamily: 'Segoe UI' }}>
          בחר חליפות
        </h2>
        <div style={{
          padding: '8px 16px',
          background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
          color: 'white',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: '600',
          fontFamily: 'Segoe UI'
        }}>
          נבחרו: {selectedUnits.length} חליפות
        </div>
      </div>

      {availableUnits.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#F8FAFC',
          borderRadius: '12px',
          border: '2px dashed #E2E8F0'
        }}>
          <Package size={48} style={{ color: '#CBD5E1', marginBottom: '16px' }} />
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', marginBottom: '8px', fontFamily: 'Segoe UI' }}>
            אין חליפות זמינות
          </div>
          <div style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>
            אין חליפות זמינות בתאריכים אלו
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
          {availableUnits.map(unit => {
            const isSelected = selectedUnits.find(u => u._id === unit._id);
            const isHovered = hoveredId === unit._id;
            
            return (
              <div
                key={unit._id}
                onClick={() => onToggle(unit)}
                onMouseEnter={() => setHoveredId(unit._id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  padding: '20px',
                  borderRadius: '8px',
                  border: isSelected ? '2px solid #1E293B' : '1px solid #E2E8F0',
                  background: isSelected ? '#F0F9FF' : isHovered ? '#F8FAFC' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700', fontSize: '16px', color: '#1E293B', marginBottom: '6px', fontFamily: 'Segoe UI' }}>
                      {unit.sku?.type} {unit.sku?.color} - מידה {unit.sku?.size}
                    </div>
                    <div style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Segoe UI' }}>
                      {unit.serialNumber} • {unit.sku?.brand || 'ללא מותג'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'left', marginRight: '24px' }}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#D4AF37', fontFamily: 'Segoe UI' }}>
                      ₪{(unit.sku?.rentalPrice || 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'Segoe UI' }}>ליום</div>
                  </div>
                  {isSelected && (
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Check size={20} style={{ color: 'white' }} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Step 4: Confirmation
const Confirmation = ({ customer, eventDate, rentalDates, selectedUnits, totalPrice }) => {
  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '24px', fontFamily: 'Segoe UI' }}>
        אישור פרטי ההשכרה
      </h2>

      {/* Customer Info */}
      <div style={{
        background: '#F8FAFC',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid #E2E8F0'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1E293B', marginBottom: '12px', fontFamily: 'Segoe UI' }}>
          👤 לקוח
        </h3>
        <div style={{ fontSize: '15px', color: '#64748B', fontFamily: 'Segoe UI' }}>
          {customer?.name} • {customer?.phone}
        </div>
      </div>

      {/* Dates */}
      <div style={{
        background: '#F8FAFC',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid #E2E8F0'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1E293B', marginBottom: '16px', fontFamily: 'Segoe UI' }}>
          📅 תאריכים
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '14px', fontFamily: 'Segoe UI' }}>
          <div>
            <span style={{ color: '#64748B' }}>איסוף:</span>{' '}
            <strong style={{ color: '#1E293B' }}>{formatDate(rentalDates?.pickupDate)}</strong>
          </div>
          <div>
            <span style={{ color: '#64748B' }}>אירוע:</span>{' '}
            <strong style={{ color: '#D4AF37' }}>{formatDate(eventDate)}</strong>
          </div>
          <div>
            <span style={{ color: '#64748B' }}>החזרה:</span>{' '}
            <strong style={{ color: '#1E293B' }}>{formatDate(rentalDates?.returnDate)}</strong>
          </div>
        </div>
      </div>

      {/* Selected Suits */}
      <div style={{
        background: '#F8FAFC',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid #E2E8F0'
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1E293B', marginBottom: '16px', fontFamily: 'Segoe UI' }}>
          👔 חליפות נבחרות ({selectedUnits.length})
        </h3>
        <div style={{ display: 'grid', gap: '10px' }}>
          {selectedUnits.map(unit => (
            <div
              key={unit._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'white',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'Segoe UI'
              }}
            >
              <span style={{ color: '#1E293B' }}>
                {unit.sku?.type} {unit.sku?.color} - {unit.sku?.size} ({unit.serialNumber})
              </span>
              <span style={{ fontWeight: '700', color: '#D4AF37' }}>
                ₪{(unit.sku?.rentalPrice || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div style={{
        background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(212, 175, 55, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '20px', fontWeight: '700', color: 'white', fontFamily: 'Segoe UI' }}>
            סה"כ לתשלום:
          </span>
          <span style={{ fontSize: '36px', fontWeight: '700', color: 'white', fontFamily: 'Segoe UI' }}>
            ₪{totalPrice.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CreateRental;
