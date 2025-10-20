import React, { useEffect } from 'react';
import { Notification } from '../types';
import { WarningIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon } from './Icons';

interface NotificationToastProps {
  notification: Notification;
  onClose: (id: number) => void;
}

const icons: Record<Notification['type'], React.ReactNode> = {
  warning: <WarningIcon className="h-6 w-6 text-yellow-500" />,
  success: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
  info: <InformationCircleIcon className="h-6 w-6 text-blue-500" />,
};

const titles: Record<Notification['type'], string> = {
  warning: 'Low Stock Alert',
  success: 'Success',
  info: 'Information',
};

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(notification.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [notification.id, onClose]);

  return (
    <div className="max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {icons[notification.type]}
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            <p className="text-sm font-medium text-gray-900">{titles[notification.type]}</p>
            <p className="mt-1 text-sm text-gray-500">{notification.message}</p>
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={() => onClose(notification.id)}
              className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span className="sr-only">Close</span>
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationToast;