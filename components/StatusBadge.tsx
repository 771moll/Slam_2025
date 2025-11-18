import React from 'react';
import { RequestStatus } from '../types';

const StatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => {
  const styles = {
    [RequestStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    [RequestStatus.WITH_TRAINER]: 'bg-blue-100 text-blue-800 border-blue-200',
    [RequestStatus.ESCALATED_HOD]: 'bg-purple-100 text-purple-800 border-purple-200',
    [RequestStatus.ESCALATED_DEAN]: 'bg-red-100 text-red-800 border-red-200',
    [RequestStatus.CLOSED]: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status}
    </span>
  );
};

export default StatusBadge;