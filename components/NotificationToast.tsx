import React, { useEffect } from 'react';
import { Notification } from '../types';
import { WarningIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon } from './Icons';

interface NotificationToastProps {
  notification: Notification;
  onClose: (id: number) => void;
  onRestock: (itemId: string) => void;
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

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose, onRestock }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(notification.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [notification.id, onClose]);

  return (
    <div
      role="alert"
      className="max-w-sm w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg pointer-events-auto ring-1 ring-black dark:ring-white ring-opacity-5 dark:ring-opacity-10 overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {icons[notification.type]}
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{titles[notification.type]}</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{notification.message}</p>
            {notification.type === 'warning' && notification.itemId && (
              <div className="mt-2">
                <button
                  onClick={() => {
                    if (notification.itemId) onRestock(notification.itemId);
                    onClose(notification.id);
                  }}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Restock Now
                </button>
              </div>
            )}
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={() => onClose(notification.id)}
              aria-label="Close notification"
              className="bg-white dark:bg-gray-800 rounded-md inline-flex text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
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