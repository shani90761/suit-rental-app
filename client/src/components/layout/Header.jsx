import { useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const Header = ({ title }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const today = new Date();
  
  return (
    <header className="h-20 bg-gradient-to-l from-white via-accent/5 to-white shadow-lg flex items-center justify-between px-6 sticky top-0 z-40 border-b-2 border-accent/20">
      {/* Page Title */}
      <h2 className="text-2xl font-bold text-primary-dark" style={{ fontFamily: "'Playfair Display', serif" }}>
        {title}
      </h2>
      
      {/* Center - Search */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative group">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-accent/50 group-hover:text-accent transition-colors" size={18} />
          <input
            type="text"
            placeholder="חיפוש..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border-2 border-accent/20 bg-white focus:border-accent focus:shadow-lg focus:shadow-accent/20 outline-none transition-all"
          />
        </div>
      </div>
      
      {/* Left side - Date & Notifications */}
      <div className="flex items-center gap-4">
        {/* Today's date */}
        <div className="text-sm text-primary-dark bg-accent/10 px-4 py-2 rounded-lg">
          <span className="font-bold text-accent">{formatDate(today, 'EEEE')}</span>
          <span className="mx-2 text-accent">|</span>
          <span className="font-medium">{formatDate(today)}</span>
        </div>
        
        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl bg-gradient-to-br from-accent/10 to-accent/20 hover:from-accent/20 hover:to-accent/30 transition-all hover:scale-110 group">
          <Bell size={20} className="text-primary-dark group-hover:animate-wiggle" />
          {/* Notification badge */}
          <span className="absolute top-1 left-1 w-2.5 h-2.5 bg-gradient-to-br from-red-400 to-red-600 rounded-full pulse-glow"></span>
        </button>
        
        {/* User */}
        <div className="flex items-center gap-3 pr-4 border-r-2 border-accent/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-dark to-accent-light flex items-center justify-center text-primary-dark font-bold text-lg shadow-lg">
            מ
          </div>
          <span className="text-sm font-semibold text-primary-dark">מנהל</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
