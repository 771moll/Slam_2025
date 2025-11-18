
export enum UserRole {
  TRAINEE = 'متدرب',
  TRAINER = 'مدرب',
  HOD = 'رئيس قسم',
  DEAN = 'العميد'
}

export enum RequestStatus {
  PENDING = 'معلق',
  WITH_TRAINER = 'عند المدرب',
  ESCALATED_HOD = 'مرفوع لرئيس القسم',
  ESCALATED_DEAN = 'مرفوع للعميد',
  CLOSED = 'مغلق'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  isActive: boolean; // New field for account status
}

export interface ResponseMessage {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  role: UserRole;
  message: string;
  createdAt: string;
}

export interface RequestTicket {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  createdById: string;
  createdByName: string;
  assignedToRole: UserRole; 
  assignedToUserId?: string; // New field to track specific trainer
  createdAt: string;
  updatedAt: string;
  responses: ResponseMessage[];
  autoEscalationDate?: string;
}
