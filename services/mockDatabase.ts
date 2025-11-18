
import { User, UserRole, RequestTicket, RequestStatus, ResponseMessage } from '../types';

const USER_STORAGE_KEY = 'nizam_users_v1';
const REQ_STORAGE_KEY = 'nizam_requests_v2';

// Seed Data
export const SEED_USERS: User[] = [
  { id: 'u1', name: 'أحمد المتدرب', role: UserRole.TRAINEE, email: 'student@edu.sa', isActive: true },
  { id: 'u2', name: 'أ. محمد (مدرب حاسب)', role: UserRole.TRAINER, email: 'trainer1@edu.sa', isActive: true },
  { id: 'u5', name: 'م. فهد (مدرب شبكات)', role: UserRole.TRAINER, email: 'trainer2@edu.sa', isActive: true },
  { id: 'u6', name: 'د. سامي (مدرب برمجة)', role: UserRole.TRAINER, email: 'trainer3@edu.sa', isActive: true },
  { id: 'u3', name: 'د. خالد (رئيس القسم)', role: UserRole.HOD, email: 'hod@edu.sa', isActive: true },
  { id: 'u4', name: 'البروفيسور صالح (العميد)', role: UserRole.DEAN, email: 'dean@edu.sa', isActive: true },
];

// Helper to generate ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- USER MANAGEMENT ---

export const getAllUsers = (): User[] => {
  const stored = localStorage.getItem(USER_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(SEED_USERS));
  return SEED_USERS;
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
};

export const upsertUser = (user: Partial<User>) => {
  const users = getAllUsers();
  if (user.id) {
    // Update
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) {
      users[index] = { ...users[index], ...user } as User;
    }
  } else {
    // Create
    const newUser: User = {
      id: generateId(),
      name: user.name!,
      email: user.email!,
      role: user.role!,
      isActive: true
    };
    users.push(newUser);
  }
  saveUsers(users);
  return users;
};

export const deleteUser = (userId: string) => {
  let users = getAllUsers();
  users = users.filter(u => u.id !== userId);
  saveUsers(users);
  return users;
};

// --- REQUEST MANAGEMENT ---

export const getStoredRequests = (): RequestTicket[] => {
  const stored = localStorage.getItem(REQ_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  // Initial seed if empty
  const initial: RequestTicket[] = [
    {
      id: 'req_1',
      title: 'مشكلة في جهاز المعمل رقم 4',
      description: 'الجهاز لا يعمل وتظهر شاشة زرقاء عند التشغيل.',
      status: RequestStatus.WITH_TRAINER,
      createdById: 'u1',
      createdByName: 'أحمد المتدرب',
      assignedToRole: UserRole.TRAINER,
      assignedToUserId: 'u2',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
      responses: []
    }
  ];
  saveRequests(initial);
  return initial;
};

const saveRequests = (requests: RequestTicket[]) => {
  localStorage.setItem(REQ_STORAGE_KEY, JSON.stringify(requests));
};

export const createRequest = (user: User, title: string, description: string, assignedToUserId: string) => {
  const requests = getStoredRequests();
  const newRequest: RequestTicket = {
    id: generateId(),
    title,
    description,
    status: RequestStatus.WITH_TRAINER, // Starts with Trainer
    createdById: user.id,
    createdByName: user.name,
    assignedToRole: UserRole.TRAINER,
    assignedToUserId: assignedToUserId, // Specific trainer
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    responses: [],
    autoEscalationDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days from now
  };
  requests.unshift(newRequest);
  saveRequests(requests);
  return newRequest;
};

export const addResponse = (requestId: string, user: User, message: string) => {
  const requests = getStoredRequests();
  const reqIndex = requests.findIndex(r => r.id === requestId);
  if (reqIndex > -1) {
    const newResponse: ResponseMessage = {
      id: generateId(),
      requestId,
      userId: user.id,
      userName: user.name,
      role: user.role,
      message,
      createdAt: new Date().toISOString()
    };
    requests[reqIndex].responses.push(newResponse);
    requests[reqIndex].updatedAt = new Date().toISOString();
    saveRequests(requests);
    return requests[reqIndex];
  }
  return null;
};

export const updateStatus = (requestId: string, newStatus: RequestStatus) => {
  const requests = getStoredRequests();
  const reqIndex = requests.findIndex(r => r.id === requestId);
  if (reqIndex > -1) {
    requests[reqIndex].status = newStatus;
    
    let systemMessage = '';

    // Logic to assign based on status
    if (newStatus === RequestStatus.ESCALATED_HOD) {
        requests[reqIndex].assignedToRole = UserRole.HOD;
        requests[reqIndex].assignedToUserId = undefined; 
        systemMessage = 'تم رفع الطلب إلى رئيس القسم للمراجعة.';
    } else if (newStatus === RequestStatus.ESCALATED_DEAN) {
        requests[reqIndex].assignedToRole = UserRole.DEAN;
        requests[reqIndex].assignedToUserId = undefined;
        systemMessage = 'تم رفع الطلب إلى العميد.';
    } else if (newStatus === RequestStatus.CLOSED) {
        systemMessage = 'تم إغلاق الطلب.';
    }

    // Add system notification to chat
    if (systemMessage) {
        requests[reqIndex].responses.push({
            id: generateId(),
            requestId: requestId,
            userId: 'system',
            userName: 'النظام',
            role: UserRole.TRAINER, // Placeholder
            message: systemMessage,
            createdAt: new Date().toISOString()
        });
    }

    requests[reqIndex].updatedAt = new Date().toISOString();
    saveRequests(requests);
    return requests[reqIndex];
  }
  return null;
};

export const deleteRequest = (requestId: string) => {
    let requests = getStoredRequests();
    requests = requests.filter(r => r.id !== requestId);
    saveRequests(requests);
    return requests;
}

// Simulates the Cron Job for PHP
export const checkAutoEscalation = () => {
  const requests = getStoredRequests();
  let changed = false;
  const now = new Date();

  requests.forEach(req => {
    if (req.status === RequestStatus.WITH_TRAINER && req.autoEscalationDate) {
      const escalationDate = new Date(req.autoEscalationDate);
      if (now > escalationDate) {
        req.status = RequestStatus.ESCALATED_HOD;
        req.assignedToRole = UserRole.HOD;
        req.assignedToUserId = undefined; // Open to all HoDs
        
        // Add system note
        req.responses.push({
          id: generateId(),
          requestId: req.id,
          userId: 'system',
          userName: 'النظام',
          role: UserRole.HOD, 
          message: 'تم التصعيد تلقائياً لعدم الرد خلال 3 أيام.',
          createdAt: new Date().toISOString()
        });
        changed = true;
      }
    }
  });

  if (changed) saveRequests(requests);
};
