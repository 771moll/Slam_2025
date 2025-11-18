
import React, { useState, useEffect } from 'react';
import { RequestTicket, RequestStatus } from '../types';
import { getStoredRequests, deleteRequest, updateStatus } from '../services/mockDatabase';
import StatusBadge from './StatusBadge';
import { Trash2, Eye, CheckCircle } from 'lucide-react';

const AdminRequestManagement: React.FC = () => {
  const [requests, setRequests] = useState<RequestTicket[]>([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    setRequests(getStoredRequests());
  }, [refresh]);

  const handleDelete = (id: string) => {
    if(window.confirm('تحذير: سيتم حذف هذا الطلب وجميع الردود المرتبطة به نهائياً. هل أنت متأكد؟')) {
        deleteRequest(id);
        setRefresh(prev => prev + 1);
    }
  };

  const handleForceClose = (id: string) => {
      if(window.confirm('هل تريد إجبار إغلاق هذا الطلب؟')) {
          updateStatus(id, RequestStatus.CLOSED);
          setRefresh(prev => prev + 1);
      }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
       <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">سجل النظام الشامل (جميع الطلبات)</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4 font-medium">المعرف</th>
              <th className="p-4 font-medium">العنوان</th>
              <th className="p-4 font-medium">صاحب الطلب</th>
              <th className="p-4 font-medium">الحالة الحالية</th>
              <th className="p-4 font-medium">المسؤول حالياً</th>
              <th className="p-4 font-medium text-center">تحكم</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {requests.map(req => (
              <tr key={req.id} className="hover:bg-gray-50">
                <td className="p-4 text-gray-500 font-mono text-xs">{req.id}</td>
                <td className="p-4 font-medium text-gray-800">{req.title}</td>
                <td className="p-4">{req.createdByName}</td>
                <td className="p-4"><StatusBadge status={req.status} /></td>
                <td className="p-4 text-gray-600">
                    {req.status === RequestStatus.CLOSED ? '-' : req.assignedToRole}
                </td>
                <td className="p-4 flex justify-center gap-2">
                  {req.status !== RequestStatus.CLOSED && (
                    <button 
                        onClick={() => handleForceClose(req.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-full" 
                        title="إغلاق إجباري"
                    >
                        <CheckCircle size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleDelete(req.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-full" 
                    title="حذف من قاعدة البيانات"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRequestManagement;
