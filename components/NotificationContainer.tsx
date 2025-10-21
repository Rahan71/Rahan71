import React from 'react';
import { Notification } from '../types';
import NotificationToast from './NotificationToast';

interface NotificationContainerProps {
  notifications: Notification[];
  onClose: (id: number) => void;
  onRestock: (itemId: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications, onClose, onRestock }) => {
  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50"
    >
      <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
        {notifications.map((notification) => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onClose={onClose}
            onRestock={onRestock}
          />
        ))}
      </div>
    </div>
  );
};

export default NotificationContainer;