import React, { useState } from 'react';
import { X, Package, AlertCircle } from 'lucide-react';
import { Modal, Button, Select } from './common';
import { rentalsAPI } from '../services/api';
import { toast } from 'react-hot-toast';

const ReturnItemModal = ({ isOpen, onClose, rental, onSuccess }) => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [condition, setCondition] = useState('good');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleItemToggle = (itemId) => {
    setSelectedItems(prev => {
      if (prev.includes(itemId)) {
        return prev.filter(id => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedItems.length === 0) {
      toast.error('יש לבחור לפחות פריט אחד להחזרה');
      return;
    }

    try {
      setLoading(true);
      
      // החזר את כל הפריטים שנבחרו
      for (const itemId of selectedItems) {
        await rentalsAPI.returnItem(rental._id, {
          itemId,
          condition,
          notes
        });
      }
      
      toast.success(`${selectedItems.length} פריט${selectedItems.length > 1 ? 'ים' : ''} הוחזר${selectedItems.length > 1 ? 'ו' : ''} בהצלחה!`);
      setSelectedItems([]);
      setCondition('good');
      setNotes('');
      onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בהחזרת הפריטים');
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while rental is being fetched
  if (!rental) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="החזרת פריט" size="md">
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ fontSize: '18px', color: '#64748B', fontFamily: 'Segoe UI' }}>טוען...</div>
        </div>
      </Modal>
    );
  }

  // מציאת פריטים שעדיין לא הוחזרו
  const itemsToReturn = rental.items?.filter(item => item.returnStatus !== 'returned') || [];

  if (itemsToReturn.length === 0) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="החזרת פריטים" size="md">
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <Package size={48} style={{ color: '#059669', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', marginBottom: '8px' }}>
            כל הפריטים הוחזרו
          </h3>
          <p style={{ color: '#64748B', fontSize: '14px' }}>
            אין פריטים נוספים להחזרה בהשכרה זו
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="החזרת פריט" size="md">
      <form onSubmit={handleSubmit}>
        <div style={{
          background: 'rgba(212, 175, 55, 0.1)',
          padding: '16px',
          borderRadius: '12px',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertCircle size={18} style={{ color: '#D4AF37' }} />
            <span style={{ fontWeight: '600', color: '#1E293B', fontSize: '14px' }}>
              פרטי השכרה
            </span>
          </div>
          <div style={{ fontSize: '14px', color: '#64748B' }}>
            <div>לקוח: <strong>{rental.customer?.name}</strong></div>
            <div>תאריך אירוע: <strong>{new Date(rental.eventDate).toLocaleDateString('he-IL')}</strong></div>
            <div>פריטים להחזרה: <strong>{itemsToReturn.length}</strong></div>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#1E293B',
            marginBottom: '12px',
            fontFamily: 'Segoe UI'
          }}>
            בחר פריטים להחזרה *
          </label>

          <div style={{
              border: '2px solid #E2E8F0',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              {itemsToReturn.map((item, index) => (
                <label
                  key={item._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    cursor: 'pointer',
                    borderBottom: index < itemsToReturn.length - 1 ? '1px solid #E2E8F0' : 'none',
                    background: selectedItems.includes(item._id) ? 'rgba(212, 175, 55, 0.05)' : 'white',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (!selectedItems.includes(item._id)) {
                      e.currentTarget.style.background = '#F8FAFC';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!selectedItems.includes(item._id)) {
                      e.currentTarget.style.background = 'white';
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item._id)}
                    onChange={() => handleItemToggle(item._id)}
                    style={{
                      width: '20px',
                      height: '20px',
                      marginLeft: '12px',
                      cursor: 'pointer',
                      accentColor: '#D4AF37'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: '#1E293B', fontSize: '14px', marginBottom: '4px' }}>
                      {item.suitUnit?.sku?.type || 'חליפה'} - {item.suitUnit?.sku?.size || ''} {item.suitUnit?.sku?.color || ''}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      מס' סידורי: {item.suitUnit?.serialNumber || 'לא זמין'}
                    </div>
                  </div>
                  {selectedItems.includes(item._id) && (
                    <span style={{ color: '#059669', fontSize: '20px' }}>✓</span>
                  )}
                </label>
              ))}
            </div>
            
            {selectedItems.length > 0 && (
              <div style={{
                marginTop: '8px',
                padding: '8px 12px',
                background: 'rgba(212, 175, 55, 0.1)',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#1E293B',
                fontWeight: '600'
              }}>
                נבחרו {selectedItems.length} מתוך {itemsToReturn.length} פריטים
              </div>
            )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <Select
            label="מצב הפריט בהחזרה"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            required
            options={[
              { value: 'good', label: '✅ במצב טוב' },
              { value: 'needs_cleaning', label: '🧼 צריך ניקוי' },
              { value: 'needs_repair', label: '🔧 צריך תיקון' }
            ]}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#1E293B',
            marginBottom: '8px',
            fontFamily: 'Segoe UI'
          }}>
            הערות (אופציונלי)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="הערות על מצב הפריט..."
            rows={3}
            style={{
              width: '100%',
              padding: '10px 16px',
              borderRadius: '12px',
              border: '2px solid rgba(212, 175, 55, 0.2)',
              transition: 'all 0.3s',
              fontWeight: '500',
              outline: 'none',
              fontFamily: 'Segoe UI',
              resize: 'vertical'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#D4AF37';
              e.target.style.boxShadow = '0 4px 6px rgba(212, 175, 55, 0.2)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(212, 175, 55, 0.2)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            ביטול
          </Button>
          <Button
            type="submit"
            variant="accent"
            disabled={loading || selectedItems.length === 0}
            loading={loading}
          >
            {loading ? 'מעבד...' : `החזר ${selectedItems.length > 0 ? `(${selectedItems.length})` : ''}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReturnItemModal;
