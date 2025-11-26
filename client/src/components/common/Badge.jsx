const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className = '',
  ...props
}) => {
  const styles = {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      fontWeight: '500',
      borderRadius: '20px',
      fontSize: size === 'sm' ? '12px' : size === 'lg' ? '14px' : '13px',
      padding: size === 'sm' ? '4px 10px' : size === 'lg' ? '8px 16px' : '6px 12px'
    },
    variants: {
      default: { background: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0' },
      success: { background: 'rgba(5, 150, 105, 0.1)', color: '#059669', border: '1px solid rgba(5, 150, 105, 0.2)' },
      error: { background: 'rgba(220, 38, 38, 0.1)', color: '#DC2626', border: '1px solid rgba(220, 38, 38, 0.2)' },
      warning: { background: 'rgba(217, 119, 6, 0.1)', color: '#D97706', border: '1px solid rgba(217, 119, 6, 0.2)' },
      info: { background: 'rgba(8, 145, 178, 0.1)', color: '#0891B2', border: '1px solid rgba(8, 145, 178, 0.2)' },
      secondary: { background: 'rgba(100, 116, 139, 0.1)', color: '#64748B', border: '1px solid rgba(100, 116, 139, 0.2)' },
      gold: { background: 'rgba(212, 175, 55, 0.1)', color: '#D4AF37', border: '1px solid rgba(212, 175, 55, 0.2)' }
    }
  };
  
  return (
    <span 
      style={{
        ...styles.base,
        ...styles.variants[variant]
      }}
      className={className}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
