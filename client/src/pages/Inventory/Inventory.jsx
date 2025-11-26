import React, { useState, useEffect } from 'react';
import { Plus, Search, ChevronDown, ChevronUp, Package, Edit, X } from 'lucide-react';
import { Modal, Input, Select, Button, Badge } from '../../components/common';
import { skuAPI, unitsAPI } from '../../services/api';
import { UNIT_STATUS, SUIT_TYPES, SUIT_SIZES, SUIT_COLORS } from '../../constants';
import { formatPrice } from '../../utils/helpers';
import { toast } from 'react-hot-toast';

const Inventory = () => {
  const [skus, setSkus] = useState([]);
  const [expandedSKU, setExpandedSKU] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [selectedSKU, setSelectedSKU] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Form states
  const [skuForm, setSKUForm] = useState({
    type: '',
    size: '',
    color: '',
    brand: '',
    rentalPrice: '',
  });

  const [unitForm, setUnitForm] = useState({
    serialNumber: '',
    condition: 'excellent',
    purchasePrice: '',
    notes: '',
  });

  const fetchSKUs = async () => {
    try {
      setLoading(true);
      const response = await skuAPI.getAll();
      setSkus(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת המלאי');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSKUs();
  }, []);

  const toggleSKU = async (skuId) => {
    if (expandedSKU === skuId) {
      setExpandedSKU(null);
    } else {
      setExpandedSKU(skuId);
    }
  };

  const handleCreateSKU = async (e) => {
    e.preventDefault();
    try {
      await skuAPI.create(skuForm);
      toast.success('SKU נוצר בהצלחה!');
      setShowAddModal(false);
      setSKUForm({
        type: '',
        size: '',
        color: '',
        brand: '',
        rentalPrice: '',
      });
      fetchSKUs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה ביצירת SKU');
    }
  };

  const handleCreateUnit = async (e) => {
    e.preventDefault();
    try {
      await unitsAPI.create({
        sku: selectedSKU._id,
        ...unitForm,
      });
      toast.success('יחידה נוספה בהצלחה!');
      setShowAddUnitModal(false);
      setUnitForm({
        serialNumber: '',
        condition: 'excellent',
        purchasePrice: '',
        notes: '',
      });
      fetchSKUs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה ביצירת יחידה');
    }
  };

  const handleStatusChange = async (unitId, newStatus) => {
    try {
      await unitsAPI.updateStatus(unitId, { status: newStatus });
      toast.success('סטטוס עודכן בהצלחה!');
      fetchSKUs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בעדכון סטטוס');
    }
  };

  const filteredSKUs = skus.filter(sku => {
    const matchesSearch = sku.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sku.color.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sku.size.includes(searchQuery);
    
    const matchesType = filterType === 'all' || sku.type === filterType;
    
    return matchesSearch && matchesType;
  });

  // Calculate stats
  const totalUnits = skus.reduce((sum, sku) => sum + (sku.units?.length || 0), 0);
  const availableUnits = skus.reduce((sum, sku) => 
    sum + (sku.units?.filter(u => u.status === 'available').length || 0), 0);
  const rentedUnits = skus.reduce((sum, sku) => 
    sum + (sku.units?.filter(u => u.status === 'rented').length || 0), 0);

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
        <h1 style={{ fontSize: '2rem', color: '#1E293B', marginBottom: '0.5rem', fontWeight: '700' }}>📦 מלאי</h1>
        <p style={{ color: '#64748B', fontSize: '1rem' }}>ניהול חליפות ויחידות במלאי</p>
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
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>סה"כ יחידות</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B' }}>{totalUnits}</div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #059669'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>זמין</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#059669' }}>{availableUnits}</div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #D97706'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>מושכר</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#D97706' }}>{rentedUnits}</div>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          borderTop: '4px solid #D4AF37'
        }}>
          <div style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '0.5rem' }}>סוגי חליפות</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B' }}>{skus.length}</div>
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
        <Button icon={Plus} onClick={() => setShowAddModal(true)}>
          הוסף חליפה חדשה
        </Button>

        <div style={{ display: 'flex', gap: '1rem', flex: 1, maxWidth: '600px' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1 }}>
            <Search style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} size={18} />
            <input
              type="text"
              placeholder="חיפוש לפי סוג, צבע או מידה..."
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

          {/* Filter by Type */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              outline: 'none',
              fontSize: '14px',
              cursor: 'pointer',
              background: 'white'
            }}
          >
            <option value="all">כל הסוגים</option>
            {SUIT_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* SKU Grid */}
      {filteredSKUs.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '4rem 2rem',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        }}>
          <Package size={64} color="#E2E8F0" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1E293B', marginBottom: '0.5rem' }}>
            אין פריטים במלאי
          </h3>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>התחל על ידי הוספת חליפה ראשונה</p>
          <Button icon={Plus} onClick={() => setShowAddModal(true)}>
            הוסף חליפה
          </Button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredSKUs.map((sku) => (
            <div key={sku._id} style={{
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                      {sku.type}
                    </h3>
                    <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                      {sku.brand} | {sku.color}
                    </p>
                  </div>
                  <div style={{
                    background: 'rgba(212, 175, 55, 0.2)',
                    color: '#D4AF37',
                    padding: '0.375rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    border: '1px solid rgba(212, 175, 55, 0.3)'
                  }}>
                    מידה {sku.size}
                  </div>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                  {formatPrice(sku.rentalPrice)}
                  <span style={{ fontSize: '0.875rem', opacity: 0.8 }}> / השכרה</span>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '1.5rem' }}>
                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#1E293B', fontWeight: '700', fontSize: '1.5rem' }}>
                      {sku.units?.length || 0}
                    </div>
                    <div style={{ color: '#64748B', fontSize: '0.75rem' }}>סה"כ</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#059669', fontWeight: '700', fontSize: '1.5rem' }}>
                      {sku.units?.filter(u => u.status === 'available').length || 0}
                    </div>
                    <div style={{ color: '#64748B', fontSize: '0.75rem' }}>זמין</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#D97706', fontWeight: '700', fontSize: '1.5rem' }}>
                      {sku.units?.filter(u => u.status === 'rented').length || 0}
                    </div>
                    <div style={{ color: '#64748B', fontSize: '0.75rem' }}>מושכר</div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #E2E8F0' }}>
                  <button
                    onClick={() => toggleSKU(sku._id)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1rem',
                      background: expandedSKU === sku._id ? '#1E293B' : 'white',
                      color: expandedSKU === sku._id ? 'white' : '#1E293B',
                      border: '2px solid #1E293B',
                      borderRadius: '12px',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      fontFamily: 'Segoe UI'
                    }}
                    onMouseEnter={(e) => {
                      if (expandedSKU !== sku._id) {
                        e.target.style.background = '#1E293B';
                        e.target.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (expandedSKU !== sku._id) {
                        e.target.style.background = 'white';
                        e.target.style.color = '#1E293B';
                      }
                    }}
                  >
                    {expandedSKU === sku._id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    {expandedSKU === sku._id ? 'הסתר יחידות' : `הצג יחידות (${sku.units?.length || 0})`}
                  </button>
                  <Button
                    variant="accent"
                    size="sm"
                    icon={Plus}
                    onClick={() => {
                      setSelectedSKU(sku);
                      setShowAddUnitModal(true);
                    }}
                  >
                    הוסף יחידה
                  </Button>
                </div>

                {/* Units List */}
                {expandedSKU === sku._id && sku.units && sku.units.length > 0 && (
                  <div style={{
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid #E2E8F0'
                  }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#1E293B', marginBottom: '0.75rem' }}>
                      יחידות ({sku.units.length})
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {sku.units.map((unit) => (
                        <div key={unit._id} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.75rem',
                          background: '#F8FAFC',
                          borderRadius: '8px',
                          border: '1px solid #E2E8F0'
                        }}>
                          <div>
                            <div style={{ fontWeight: '600', color: '#1E293B', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                              #{unit.serialNumber}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {unit.condition === 'excellent' && '⭐ מצוין'}
                              {unit.condition === 'good' && '✅ טוב'}
                              {unit.condition === 'fair' && '⚠️ סביר'}
                            </div>
                          </div>
                          <Badge variant={
                            unit.status === 'available' ? 'success' :
                            unit.status === 'rented' ? 'error' :
                            unit.status === 'in_repair' ? 'warning' :
                            unit.status === 'cleaning' ? 'info' : 'secondary'
                          }>
                            {UNIT_STATUS[unit.status]?.label || unit.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add SKU Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="הוסף SKU חדש"
        size="lg"
      >
        <form onSubmit={handleCreateSKU} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="סוג חליפה"
              required
              value={skuForm.type}
              onChange={(e) => setSKUForm({ ...skuForm, type: e.target.value })}
              options={SUIT_TYPES.map(t => ({ value: t, label: t }))}
            />
            
            <Select
              label="מידה"
              required
              value={skuForm.size}
              onChange={(e) => setSKUForm({ ...skuForm, size: e.target.value })}
              options={SUIT_SIZES.map(s => ({ value: s, label: s }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="צבע"
              required
              value={skuForm.color}
              onChange={(e) => setSKUForm({ ...skuForm, color: e.target.value })}
              options={SUIT_COLORS.map(c => ({ value: c, label: c }))}
            />
            
            <Input
              label="מותג"
              value={skuForm.brand}
              onChange={(e) => setSKUForm({ ...skuForm, brand: e.target.value })}
            />
          </div>

          <Input
            label="מחיר השכרה יומי"
            type="number"
            required
            value={skuForm.rentalPrice}
            onChange={(e) => setSKUForm({ ...skuForm, rentalPrice: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>
              ביטול
            </Button>
            <Button type="submit">שמור</Button>
          </div>
        </form>
      </Modal>

      {/* Add Unit Modal */}
      <Modal
        isOpen={showAddUnitModal}
        onClose={() => setShowAddUnitModal(false)}
        title={`הוסף יחידה ל-${selectedSKU?.type} ${selectedSKU?.color} ${selectedSKU?.size}`}
      >
        <form onSubmit={handleCreateUnit} className="space-y-4">
          <Input
            label="מספר סידורי"
            required
            value={unitForm.serialNumber}
            onChange={(e) => setUnitForm({ ...unitForm, serialNumber: e.target.value })}
            placeholder="למשל: SH42-001"
          />

          <Select
            label="מצב"
            required
            value={unitForm.condition}
            onChange={(e) => setUnitForm({ ...unitForm, condition: e.target.value })}
            options={[
              { value: 'excellent', label: 'מצוין' },
              { value: 'good', label: 'טוב' },
              { value: 'fair', label: 'סביר' },
              { value: 'poor', label: 'גרוע' },
            ]}
          />

          <Input
            label="מחיר רכישה"
            type="number"
            value={unitForm.purchasePrice}
            onChange={(e) => setUnitForm({ ...unitForm, purchasePrice: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-primary-dark mb-1">הערות</label>
            <textarea
              value={unitForm.notes}
              onChange={(e) => setUnitForm({ ...unitForm, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
              rows="3"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setShowAddUnitModal(false)}>
              ביטול
            </Button>
            <Button type="submit">שמור</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Inventory;
