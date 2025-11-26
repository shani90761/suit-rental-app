const Card = ({ 
  children, 
  title, 
  subtitle,
  action,
  className = '',
  noPadding = false,
  style = {},
  onMouseEnter,
  onMouseLeave,
  ...props 
}) => {
  return (
    <div 
      style={{
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
        transition: 'all 0.2s',
        border: '2px solid transparent',
        ...style
      }}
      className={className}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      {...props}
    >
      {/* Card Header */}
      {(title || action) && (
        <div style={{
          padding: '20px',
          borderBottom: '2px solid #E2E8F0',
          background: 'linear-gradient(to left, rgba(212, 175, 55, 0.05), transparent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            {title && <h3 style={{ fontWeight: '600', color: '#0F172A', fontSize: '16px', margin: 0 }}>{title}</h3>}
            {subtitle && <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px' }}>{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      
      {/* Card Body */}
      <div style={{ padding: noPadding ? '0' : '20px' }}>
        {children}
      </div>
    </div>
  );
};

export default Card;
