import React, { useState } from 'react';
import { RequestTicket, User, UserRole, RequestStatus } from '../types';
import StatusBadge from './StatusBadge';
import { Send, FileText, ArrowUpCircle, CheckCircle, Clock, Lock, User as UserIcon } from 'lucide-react';

interface Props {
  request: RequestTicket;
  currentUser: User;
  onAddResponse: (msg: string) => void;
  onUpdateStatus: (status: RequestStatus) => void;
  onClose: () => void;
}

const RequestDetail: React.FC<Props> = ({ request, currentUser, onAddResponse, onUpdateStatus, onClose }) => {
  const [newMessage, setNewMessage] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      onAddResponse(newMessage);
      setNewMessage('');
    }
  };

  const isClosed = request.status === RequestStatus.CLOSED;
  
  // --- Workflow & Permission Logic ---
  
  // 1. Who controls the ticket currently?
  const isAssignedToMe = 
    (request.assignedToRole === currentUser.role && currentUser.role !== UserRole.TRAINER) || // HoD or Dean (Role based)
    (request.assignedToRole === UserRole.TRAINER && request.assignedToUserId === currentUser.id); // Trainer (Specific ID based)

  const isTraineeOwner = currentUser.role === UserRole.TRAINEE && request.createdById === currentUser.id;

  // 2. Who can Chat? (The "Baton Pass")
  // Trainee can always chat if not closed.
  // The official can only chat if the ticket is CURRENTLY assigned to their level.
  const canReply = !isClosed && (isTraineeOwner || isAssignedToMe);

  // 3. Escalation Actions
  const canEscalateToHoD = isAssignedToMe && request.status === RequestStatus.WITH_TRAINER;
  const canEscalateToDean = isAssignedToMe && request.status === RequestStatus.ESCALATED_HOD;
  const canClose = isTraineeOwner && !isClosed;

  const getActiveChatPartner = () => {
    switch (request.status) {
        case RequestStatus.WITH_TRAINER: return 'المدرب المختص';
        case RequestStatus.ESCALATED_HOD: return 'رئيس القسم';
        case RequestStatus.ESCALATED_DEAN: return 'العميد';
        default: return 'غير محدد';
    }
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b bg-gray-50">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-800">{request.title}</h2>
              <StatusBadge status={request.status} />
            </div>
            <p className="text-sm text-gray-500">
              بواسطة <span className="font-semibold">{request.createdByName}</span> • {new Date(request.createdAt).toLocaleDateString('ar-SA')}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-sm">
            عودة للقائمة
          </button>
        </div>
        <div className="mt-4 p-4 bg-white border rounded-md text-gray-700">
          {request.description}
        </div>
        
        {/* Current Active Conversation Indicator */}
        {!isClosed && (
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-2 rounded-full w-fit">
                <UserIcon size={14} />
                المحادثة جارية الآن مع: {getActiveChatPartner()}
            </div>
        )}
      </div>

      {/* Actions Bar */}
      {!isClosed && (canEscalateToHoD || canEscalateToDean || canClose) && (
        <div className="bg-white p-3 border-b flex gap-2 flex-wrap shadow-sm z-10">
          {canEscalateToHoD && (
            <button 
              onClick={() => onUpdateStatus(RequestStatus.ESCALATED_HOD)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm transition-colors shadow-sm"
            >
              <ArrowUpCircle size={16} />
              رفع لرئيس القسم
            </button>
          )}
          {canEscalateToDean && (
            <button 
              onClick={() => onUpdateStatus(RequestStatus.ESCALATED_DEAN)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm transition-colors shadow-sm"
            >
              <ArrowUpCircle size={16} />
              رفع للعميد
            </button>
          )}
          {canClose && (
            <button 
              onClick={() => onUpdateStatus(RequestStatus.CLOSED)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm transition-colors shadow-sm"
            >
              <CheckCircle size={16} />
              إغلاق وتم الحل
            </button>
          )}
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {request.responses.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <Clock size={48} className="mx-auto mb-2 opacity-20" />
            <p>ابدأ المحادثة الآن...</p>
          </div>
        ) : (
          request.responses.map((resp) => {
            const isMe = resp.userId === currentUser.id;
            const isSystem = resp.userId === 'system';
            
            if (isSystem) {
              return (
                 <div key={resp.id} className="flex justify-center my-4 opacity-75">
                    <div className="bg-gray-200 text-gray-600 text-[11px] font-bold px-4 py-1 rounded-full border border-gray-300 shadow-sm">
                        {resp.message}
                    </div>
                 </div>
              )
            }

            return (
              <div key={resp.id} className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[85%] relative group ${isMe ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-800'} rounded-2xl px-4 py-3 shadow-sm`}>
                  <div className="flex justify-between items-center mb-1 gap-4 border-b border-white/10 pb-1">
                    <span className={`text-xs font-bold ${isMe ? 'text-indigo-100' : 'text-indigo-600'}`}>
                      {resp.userName} <span className="opacity-75 text-[10px] font-normal">({resp.role})</span>
                    </span>
                    <span className={`text-[10px] ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                      {new Date(resp.createdAt).toLocaleTimeString('ar-SA', {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed mt-1 whitespace-pre-wrap">{resp.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t">
        {canReply ? (
            <form onSubmit={handleSend} className="flex gap-3 items-center">
            <input
                type="text"
                className="flex-1 border border-gray-300 rounded-full px-5 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                placeholder={`اكتب رسالة ${isTraineeOwner ? 'للمختص' : 'للمتدرب'}...`}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
            />
            <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-105 shadow-md"
            >
                <Send size={20} className={newMessage.trim() ? 'ml-0.5' : ''} />
            </button>
            </form>
        ) : (
            <div className="flex items-center justify-center gap-2 text-gray-500 bg-gray-100 p-3 rounded-lg text-sm">
                <Lock size={16} />
                {isClosed ? 'الطلب مغلق' : 'لا تملك صلاحية الرد في هذه المرحلة'}
            </div>
        )}
      </div>
    </div>
  );
};

export default RequestDetail;