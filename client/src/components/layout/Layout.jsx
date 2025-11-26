import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)' }}>
      {/* Navbar */}
      <Navbar />
      
      {/* Main Content - Each route renders in its own full page */}
      <div style={{ minHeight: '100vh' }}>
        <Outlet />
      </div>
      
      {/* Toast notifications */}
      <Toaster
        position="top-left"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1E293B',
            color: '#fff',
            direction: 'rtl',
          },
          success: {
            iconTheme: {
              primary: '#059669',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#DC2626',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
};

export default Layout;
