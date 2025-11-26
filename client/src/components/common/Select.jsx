import { ChevronDown } from 'lucide-react';

const Select = ({
  label,
  error,
  options = [],
  placeholder = 'בחר...',
  className = '',
  ...props
}) => {
  return (
    <div style={{ width: '100%' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: 'bold',
          color: '#1E293B',
          marginBottom: '8px',
          fontFamily: 'Segoe UI'
        }}>
          {label}
          {props.required && <span style={{ color: '#DC2626', marginRight: '4px' }}>*</span>}
        </label>
      )}
      
      <div style={{ position: 'relative' }}>
        <select
          style={{
            width: '100%',
            padding: '10px 40px 10px 16px',
            borderRadius: '12px',
            border: error ? '2px solid #DC2626' : '2px solid rgba(212, 175, 55, 0.2)',
            transition: 'all 0.3s',
            appearance: 'none',
            fontWeight: '500',
            outline: 'none',
            background: props.disabled ? '#F9FAFB' : 'white',
            color: props.disabled ? '#6B7280' : '#1E293B',
            fontFamily: 'Segoe UI'
          }}
          onFocus={(e) => {
            if (!error) {
              e.target.style.borderColor = '#D4AF37';
              e.target.style.boxShadow = '0 4px 6px rgba(212, 175, 55, 0.2)';
            }
          }}
          onBlur={(e) => {
            if (!error) {
              e.target.style.borderColor = 'rgba(212, 175, 55, 0.2)';
              e.target.style.boxShadow = 'none';
            }
          }}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <ChevronDown 
          size={18} 
          style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'rgba(212, 175, 55, 0.5)',
            pointerEvents: 'none'
          }}
        />
      </div>
      
      {error && (
        <p style={{
          marginTop: '8px',
          fontSize: '14px',
          color: '#DC2626',
          fontWeight: '500',
          fontFamily: 'Segoe UI'
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Select;
