
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { User } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, trainerId: string) => void;
  trainers: User[];
}

const CreateRequestModal: React.FC<Props> = ({ isOpen, onClose, onSubmit, trainers }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTrainer, setSelectedTrainer] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && description && selectedTrainer) {
      onSubmit(title, description, selectedTrainer);
      setTitle('');
      setDescription('');
      setSelectedTrainer('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md shadow-xl animate-fade-in">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">تقديم شكوى أو ملاحظة جديدة</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">عنوان الشكوى</label>
            <input
              type="text"
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="مثال: عطل في جهاز العرض"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">توجيه إلى المدرب</label>
            <select 
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
              value={selectedTrainer}
              onChange={(e) => setSelectedTrainer(e.target.value)}
            >
              <option value="">-- اختر المدرب --</option>
              {trainers.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">سيتم إرسال الشكوى لهذا المدرب فقط.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">التفاصيل</label>
            <textarea
              required
              rows={4}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="اشرح المشكلة بالتفصيل..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-indigo-600 text-white hover:bg-indigo-700 rounded-md shadow-sm"
            >
              إرسال الطلب
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequestModal;
