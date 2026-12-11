import React from 'react';
import { useNotifications } from './NotificationContext';

const NotificationBell = () => {
  const { unreadCount, setIsPanelOpen } = useNotifications();

  return (
    <div className="notification-bell" onClick={() => setIsPanelOpen(true)}>
      <i className="fa-regular fa-bell"></i>
      {unreadCount > 0 && (
        <span className="bell-badge">{unreadCount}</span>
      )}
    </div>
  );
};

export default NotificationBell;