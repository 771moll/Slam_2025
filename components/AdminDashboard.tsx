
import React, { useState } from 'react';
import { Users, FileText } from 'lucide-react';
import AdminUserManagement from './AdminUserManagement';
import AdminRequestManagement from './AdminRequestManagement';

const AdminDashboard: React.FC<{ currentUserId: string }> = ({ currentUserId }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'requests'>('users');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-4 bg-white p-2 rounded-lg shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
            activeTab === 'users' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users size={18} />
          إدارة المستخدمين
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
            activeTab === 'requests' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText size={18} />
          إدارة الطلبات
        </button>
      </div>

      {activeTab === 'users' ? (
        <AdminUserManagement currentUserId={currentUserId} />
      ) : (
        <AdminRequestManagement />
      )}
    </div>
  );
};

export default AdminDashboard;
