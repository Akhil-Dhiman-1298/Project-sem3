import React from 'react';
import { useNotifications } from './NotificationContext';
import NotificationPanel from './NotificationPanel';

const NotificationBell = ({ role }) => {
  const { unreadCount, setIsPanelOpen } = useNotifications();

  return (
    <>
      <div className="notification-bell" onClick={() => setIsPanelOpen(true)} title="Notifications">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
      </div>
      
      {/* Panel yahin render hoga, role ke hisaab se filter karega */}
      <NotificationPanel currentUserRole={role} />
    </>
  );
};

export default NotificationBell;