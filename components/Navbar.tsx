import React from 'react';
import { User, UserRole } from '../types';
import { LogOut, Menu, Bell } from 'lucide-react';

interface NavbarProps {
  user: User;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.DEAN: return 'bg-red-100 text-red-800 border-red-200';
      case UserRole.HOD: return 'bg-purple-100 text-purple-800 border-purple-200';
      case UserRole.TRAINER: return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Menu size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">نظام الشكاوى</h1>
            <p className="text-xs text-gray-500">الكلية التقنية</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`hidden md:flex px-3 py-1 rounded-full border text-sm font-medium ${getRoleColor(user.role)}`}>
            {user.role}
          </div>
          <span className="hidden md:block font-medium text-gray-700">{user.name}</span>
          
          <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
            title="تسجيل الخروج"
          >
            <LogOut size={20} />
            <span className="hidden md:inline">خروج</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;