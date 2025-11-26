import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants';
import { Settings } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside style={{
      position: 'fixed',
      right: 0,
      top: 0,
      height: '100vh',
      width: '256px',
      background: 'linear-gradient(180deg, #1E293B 0%, #334155 100%)',
      color: 'white',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      zIndex: 50,
      borderLeft: '1px solid rgba(212, 175, 55, 0.2)'
    }}>
      {/* Logo */}
      <div style={{
        height: '80px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid rgba(212, 175, 55, 0.2)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: '#D4AF37',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              🎩
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#D4AF37', margin: 0 }}>
              חליפות VIP
            </h1>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav style={{ marginTop: '30px', padding: '0 16px' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {NAV_ITEMS.map((item) => (
            <li key={item.path} style={{ marginBottom: '8px' }}>
              <NavLink
                to={item.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive ? '#1E293B' : 'white',
                  background: isActive ? '#D4AF37' : 'transparent',
                  fontWeight: isActive ? '600' : '400',
                  transition: 'all 0.2s',
                  border: isActive ? 'none' : '1px solid transparent'
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = 'rgba(212, 175, 55, 0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Settings at bottom */}
      <div style={{ position: 'absolute', bottom: '24px', right: '16px', left: '16px' }}>
        <NavLink
          to="/settings"
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '8px',
            textDecoration: 'none',
            color: isActive ? '#1E293B' : 'white',
            background: isActive ? '#D4AF37' : 'transparent',
            fontWeight: isActive ? '600' : '400',
            transition: 'all 0.2s'
          })}
          onMouseEnter={(e) => {
            if (!e.currentTarget.classList.contains('active')) {
              e.currentTarget.style.background = 'rgba(212, 175, 55, 0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!e.currentTarget.classList.contains('active')) {
              e.currentTarget.style.background = 'transparent';
            }
          }}
        >
          <Settings size={20} />
          <span>הגדרות</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
