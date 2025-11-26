const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  loading = false,
  icon: Icon,
  onClick,
  type = 'button',
  className = '',
  ...props 
}) => {
  const styles = {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      fontWeight: '600',
      borderRadius: '8px',
      transition: 'all 0.2s',
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      opacity: disabled || loading ? 0.5 : 1,
      border: 'none',
      fontSize: '14px'
    },
    variants: {
      primary: {
        background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
        color: 'white',
        border: '1px solid rgba(212, 175, 55, 0.2)'
      },
      secondary: {
        background: 'white',
        color: '#1E293B',
        border: '2px solid #E2E8F0'
      },
      accent: {
        background: '#D4AF37',
        color: '#1E293B'
      },
      outline: {
        background: 'transparent',
        color: '#D4AF37',
        border: '2px solid #D4AF37'
      },
      ghost: {
        background: 'transparent',
        color: '#64748B',
        border: 'none'
      },
      danger: {
        background: '#DC2626',
        color: 'white',
        border: 'none'
      },
      success: {
        background: '#059669',
        color: 'white',
        border: 'none'
      }
    },
    sizes: {
      sm: {
        padding: '8px 16px'
      },
      md: {
        padding: '12px 24px'
      },
      lg: {
        padding: '14px 28px',
        fontSize: '16px'
      }
    }
  };

  const handleMouseEnter = (e) => {
    if (!disabled && !loading) {
      e.currentTarget.style.transform = 'translateY(-2px)';
      if (variant === 'primary') {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(30, 41, 59, 0.3)';
      } else if (variant === 'accent') {
        e.currentTarget.style.background = '#E5C158';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
      } else if (variant === 'secondary') {
        e.currentTarget.style.borderColor = '#D4AF37';
        e.currentTarget.style.background = 'rgba(212, 175, 55, 0.05)';
      }
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled && !loading) {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
      if (variant === 'accent') {
        e.currentTarget.style.background = '#D4AF37';
      } else if (variant === 'secondary') {
        e.currentTarget.style.borderColor = '#E2E8F0';
        e.currentTarget.style.background = 'white';
      }
    }
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        ...styles.base,
        ...styles.variants[variant],
        ...styles.sizes[size]
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={className}
      {...props}
    >
      {loading ? (
        <div style={{
          width: '16px',
          height: '16px',
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 16 : size === 'lg' ? 22 : 18} />
      ) : null}
      {children}
    </button>
  );
};

export default Button;
