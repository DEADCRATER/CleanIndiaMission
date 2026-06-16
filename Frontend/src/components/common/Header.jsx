import React from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../api/authService';
import storage from '../../utils/storage';

const Header = () => {
  const navigate = useNavigate();
  const user = storage.getUser();

  const handleLogout = () => {
    authService.logout();
  };

  const roleConfig = {
    admin: { color: 'text-purple-400', label: 'Administrator' },
    worker: { color: 'text-blue-400', label: 'Field Worker' },
    user: { color: 'text-emerald-400', label: 'Citizen' }
  };

  const config = roleConfig[user?.role] || roleConfig.user;

  return (
    <header className="bg-gray-900/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-xl shadow-lg">
              ♻️
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent hidden sm:block">
              EcoClean
            </span>
          </div>

          {/* User & Actions Section */}
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-bold text-white tracking-wide">{user?.fullName || user?.name || 'User'}</span>
              <span className={`text-[10px] uppercase font-bold tracking-widest ${config.color}`}>
                {config.label}
              </span>
            </div>
            
            <div className="h-8 w-[1px] bg-white/10 hidden md:block"></div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-all group"
            >
              <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">🚪</span>
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
