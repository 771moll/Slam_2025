
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { getAllUsers, upsertUser, deleteUser } from '../services/mockDatabase';
import { Edit2, Trash2, UserPlus, Check, X, AlertCircle } from 'lucide-react';

const AdminUserManagement: React.FC<{ currentUserId: string }> = ({ currentUserId }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: UserRole.TRAINEE, isActive: true });

  useEffect(() => {
    setUsers(getAllUsers());
  }, []);

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({ name: user.name, email: user.email, role: user.role, isActive: user.isActive });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', role: UserRole.TRAINEE, isActive: true });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userData = {
        id: editingUser?.id,
        ...formData
    };
    const updatedList = upsertUser(userData);
    setUsers(updatedList);
    setIsModalOpen(false);
  };

  const handleDelete = (userId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المستخدم نهائياً؟')) {
      const updatedList = deleteUser(userId);
      setUsers(updatedList);
    }
  };

  const toggleStatus = (user: User) => {
      const updatedList = upsertUser({ ...user, isActive: !user.isActive });
      setUsers(updatedList);
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">إدارة المستخدمين</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <UserPlus size={18} />
          إضافة مستخدم
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4 font-medium">الاسم</th>
              <th className="p-4 font-medium">البريد الإلكتروني</th>
              <th className="p-4 font-medium">الدور</th>
              <th className="p-4 font-medium">الحالة</th>
              <th className="p-4 font-medium text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-800">{user.name}</td>
                <td className="p-4 text-gray-600">{user.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${user.role === UserRole.DEAN ? 'bg-red-100 text-red-800' : 
                      user.role === UserRole.HOD ? 'bg-purple-100 text-purple-800' : 
                      user.role === UserRole.TRAINER ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                    <button 
                        onClick={() => {
                            if (user.id !== currentUserId) toggleStatus(user);
                        }}
                        disabled={user.id === currentUserId}
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-bold transition-colors
                        ${user.isActive ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                    >
                        {user.isActive ? 'نشط' : 'معطل'}
                    </button>
                </td>
                <td className="p-4 flex justify-center gap-2">
                  <button 
                    onClick={() => handleOpenModal(user)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
                    title="تعديل"
                  >
                    <Edit2 size={16} />
                  </button>
                  {user.id !== currentUserId && (
                    <button 
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                        title="حذف"
                    >
                        <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                <input 
                  type="text" 
                  required 
                  className="w-full p-2 border rounded-md"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  required 
                  className="w-full p-2 border rounded-md"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الدور</label>
                <select 
                  className="w-full p-2 border rounded-md bg-white"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                  disabled={!!editingUser && editingUser.id === currentUserId} // Cannot change own role
                >
                    {/* Filter out DEAN so new deans cannot be created */}
                  {Object.values(UserRole)
                    .filter(role => role !== UserRole.DEAN)
                    .map(role => (
                        <option key={role} value={role}>{role}</option>
                    ))
                  }
                  {/* If editing self (Dean), show Dean option but it is disabled above */}
                  {editingUser?.role === UserRole.DEAN && <option value={UserRole.DEAN}>{UserRole.DEAN}</option>}
                </select>
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    لا يمكن إنشاء حساب برتبة عميد
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
