
import React, { useState, useEffect } from 'react';
import { User, UserRole, RequestTicket, RequestStatus } from './types';
import { getAllUsers, getStoredRequests, createRequest, addResponse, updateStatus, checkAutoEscalation } from './services/mockDatabase';
import Navbar from './components/Navbar';
import StatusBadge from './components/StatusBadge';
import CreateRequestModal from './components/CreateRequestModal';
import RequestDetail from './components/RequestDetail';
import AdminDashboard from './components/AdminDashboard';
import { Plus, Search, Filter, LayoutDashboard, Clock, Shield } from 'lucide-react';

// Helper for filtering requests based on role
const filterRequests = (requests: RequestTicket[], user: User) => {
  switch (user.role) {
    case UserRole.TRAINEE:
      // Trainee sees only their own requests
      return requests.filter(r => r.createdById === user.id);
      
    case UserRole.TRAINER:
      // Trainer sees requests currently assigned to them specifically
      // OR requests they have previously responded to (History)
      return requests.filter(r => 
        r.assignedToUserId === user.id || 
        r.responses.some(res => res.userId === user.id)
      );

    case UserRole.HOD:
      // HoD sees requests currently Escalated to HoD
      // OR requests Escalated further to Dean (monitoring)
      // OR requests they participated in
      return requests.filter(r => 
        r.status === RequestStatus.ESCALATED_HOD || 
        r.status === RequestStatus.ESCALATED_DEAN ||
        r.responses.some(res => res.userId === user.id)
      );

    case UserRole.DEAN:
      // Dean sees everything that has reached Dean level
      // And likely has access to see lower levels if needed (showing all for now for visibility)
      // But let's prioritize Dean Escalations for the main dashboard
      return requests.filter(r => 
        r.status === RequestStatus.ESCALATED_DEAN ||
        r.status === RequestStatus.ESCALATED_HOD ||
        r.status === RequestStatus.CLOSED
      ); 

    default:
      return [];
  }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<RequestTicket[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RequestTicket | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  // View Mode: 'dashboard' (standard) or 'admin' (dean only)
  const [viewMode, setViewMode] = useState<'dashboard' | 'admin'>('dashboard');

  // Initial Load & Auto-escalation Simulation
  useEffect(() => {
    checkAutoEscalation();
    const reqData = getStoredRequests();
    const usrData = getAllUsers();
    setRequests(reqData);
    setUsersList(usrData);
  }, [refreshTrigger, currentUser, viewMode]);

  const handleLogin = (userId: string) => {
    const user = usersList.find(u => u.id === userId);
    if (user && user.isActive) {
      setCurrentUser(user);
      setSelectedRequest(null);
      setViewMode('dashboard');
    } else if (user && !user.isActive) {
      alert('هذا الحساب معطل. يرجى مراجعة الإدارة.');
    }
  };

  const handleCreateRequest = (title: string, description: string, trainerId: string) => {
    if (currentUser) {
      createRequest(currentUser, title, description, trainerId);
      setRefreshTrigger(prev => prev + 1);
    }
  };

  const handleAddResponse = (msg: string) => {
    if (selectedRequest && currentUser) {
      const updated = addResponse(selectedRequest.id, currentUser, msg);
      if (updated) {
        setSelectedRequest(updated);
        setRefreshTrigger(prev => prev + 1);
      }
    }
  };

  const handleUpdateStatus = (status: RequestStatus) => {
    if (selectedRequest) {
      const updated = updateStatus(selectedRequest.id, status);
      if (updated) {
        setSelectedRequest(updated);
        setRefreshTrigger(prev => prev + 1);
      }
    }
  };

  const trainersList = usersList.filter(u => u.role === UserRole.TRAINER && u.isActive);

  // Login Screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <div className="text-center mb-8">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <LayoutDashboard className="text-blue-600" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">نظام إدارة الشكاوى</h1>
            <p className="text-gray-500 mt-2">الرجاء اختيار المستخدم للدخول (محاكاة)</p>
          </div>
          <div className="space-y-3">
            {usersList.map(u => (
              <button
                key={u.id}
                onClick={() => handleLogin(u.id)}
                disabled={!u.isActive}
                className={`w-full p-4 rounded-xl border border-gray-200 transition-all flex items-center justify-between group ${!u.isActive ? 'opacity-50 bg-gray-100 cursor-not-allowed' : 'hover:border-blue-500 hover:bg-blue-50'}`}
              >
                <div className="text-right">
                  <div className={`font-bold ${u.isActive ? 'text-gray-800 group-hover:text-blue-700' : 'text-gray-400'}`}>
                    {u.name} { !u.isActive && '(معطل)' }
                  </div>
                  <div className="text-xs text-gray-500">{u.role}</div>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  u.role === UserRole.DEAN ? 'bg-red-500' : 
                  u.role === UserRole.HOD ? 'bg-purple-500' : 
                  u.role === UserRole.TRAINER ? 'bg-blue-500' : 'bg-green-500'
                }`}></div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard View
  if (currentUser.role === UserRole.DEAN && viewMode === 'admin') {
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
         <Navbar user={currentUser} onLogout={() => setCurrentUser(null)} />
         <main className="max-w-7xl w-full mx-auto p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Shield className="text-indigo-600" />
                    لوحة تحكم العميد
                </h1>
                <button 
                    onClick={() => setViewMode('dashboard')}
                    className="text-indigo-600 hover:text-indigo-800 font-medium"
                >
                    العودة للشكاوى
                </button>
            </div>
            <AdminDashboard currentUserId={currentUser.id} />
         </main>
      </div>
    );
  }

  // Standard Dashboard Logic
  const visibleRequests = filterRequests(requests, currentUser);
  const pendingCount = visibleRequests.filter(r => r.status !== RequestStatus.CLOSED).length;
  const closedCount = visibleRequests.filter(r => r.status === RequestStatus.CLOSED).length;

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar user={currentUser} onLogout={() => setCurrentUser(null)} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Request List */}
        <div className={`lg:col-span-4 ${selectedRequest ? 'hidden lg:flex' : 'flex'} flex-col gap-6`}>
          
          {/* Dean Switcher */}
          {currentUser.role === UserRole.DEAN && (
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 rounded-xl shadow-lg text-white flex justify-between items-center">
                  <div>
                      <div className="font-bold">وضع الإدارة</div>
                      <div className="text-xs text-indigo-100">إدارة المستخدمين والطلبات</div>
                  </div>
                  <button 
                    onClick={() => setViewMode('admin')}
                    className="bg-white text-indigo-600 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-indigo-50 transition-colors"
                  >
                      دخول
                  </button>
              </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-gray-500 text-xs font-medium mb-1">الطلبات النشطة</div>
              <div className="text-2xl font-bold text-indigo-600">{pendingCount}</div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-gray-500 text-xs font-medium mb-1">المغلقة</div>
              <div className="text-2xl font-bold text-gray-600">{closedCount}</div>
            </div>
          </div>

          {/* Actions & Filters */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">الطلبات والشكاوى</h2>
            {currentUser.role === UserRole.TRAINEE && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus size={18} />
                طلب جديد
              </button>
            )}
          </div>

          {/* Search */}
          <div className="relative">
            <input 
              type="text" 
              placeholder="بحث في الطلبات..." 
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>

          {/* Request List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 min-h-[400px]">
            {visibleRequests.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Filter size={32} className="mx-auto mb-2 opacity-20" />
                <p>لا توجد طلبات للعرض</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {visibleRequests.map(req => (
                  <button
                    key={req.id}
                    onClick={() => setSelectedRequest(req)}
                    className={`w-full text-right p-4 hover:bg-gray-50 transition-colors ${selectedRequest?.id === req.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-gray-800 line-clamp-1 text-sm">{req.title}</span>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">{new Date(req.createdAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{req.description}</p>
                    <div className="flex justify-between items-center">
                      <StatusBadge status={req.status} />
                      {req.autoEscalationDate && req.status === RequestStatus.WITH_TRAINER && (
                        <div className="flex items-center gap-1 text-[10px] text-orange-500" title="موعد التصعيد التلقائي">
                           <Clock size={12} />
                           <span>مؤقت</span>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Detail View */}
        <div className={`lg:col-span-8 ${selectedRequest ? 'flex' : 'hidden lg:flex'} flex-col h-[calc(100vh-140px)]`}>
          {selectedRequest ? (
            <RequestDetail 
              request={selectedRequest}
              currentUser={currentUser}
              onAddResponse={handleAddResponse}
              onUpdateStatus={handleUpdateStatus}
              onClose={() => setSelectedRequest(null)}
            />
          ) : (
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex items-center justify-center text-gray-400 flex-col">
              <LayoutDashboard size={64} className="mb-4 opacity-10" />
              <p className="text-lg">اختر طلباً من القائمة لعرض التفاصيل</p>
              <p className="text-sm mt-2">أو قم بإنشاء طلب جديد إذا كنت متدرباً</p>
            </div>
          )}
        </div>

      </main>

      <CreateRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateRequest}
        trainers={trainersList}
      />
    </div>
  );
};

export default App;
