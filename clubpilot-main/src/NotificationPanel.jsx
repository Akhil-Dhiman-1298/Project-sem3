import React from 'react';
import { createPortal } from 'react-dom';
import { useNotifications } from './NotificationContext';
import { useNavigate } from 'react-router-dom'; 
import { useTheme } from './ThemeContext';
import './App.css';

const NotificationPanel = ({ currentUserRole }) => {
  const { notifications, isPanelOpen, setIsPanelOpen, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  if (!isPanelOpen) return null;

  const filteredNotifications = notifications.filter(n => {
    if (currentUserRole === 'user' || currentUserRole === 'user1') {
      return n.targetRole === 'all' || n.targetRole === 'user' || !n.targetRole; 
    }
    return true; 
  });

  const handleNotificationClick = (notif) => {
    markAsRead(notif.id);
    setIsPanelOpen(false);
    if (notif.link) navigate(notif.link); 
  };

  return createPortal(
    <>
      <div className="notif-backdrop" onClick={() => setIsPanelOpen(false)}></div>
      
      <div className={`notif-panel ${darkMode ? 'dark' : ''}`}>
        <div className="notif-header">
          <h3>Notifications</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={markAllAsRead} className="mark-read-btn">Mark all as read</button>
            {/* 🔥 Mobile close button */}
            <button className="notif-close-btn" onClick={() => setIsPanelOpen(false)}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div className="notif-list">
          {filteredNotifications.length === 0 ? (
            <p className="no-notif">No notifications yet.</p>
          ) : (
            filteredNotifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`notif-item ${notif.isRead ? 'read' : 'unread'}`}
                onClick={() => handleNotificationClick(notif)}
              >
                <div className={`notif-icon ${notif.type}`}>
                  {notif.type === 'task' && <i className="fa-solid fa-list-check"></i>}
                  {notif.type === 'event' && <i className="fa-solid fa-calendar-check"></i>}
                  {notif.type === 'role' && <i className="fa-solid fa-star"></i>}
                  {notif.type === 'profile' && <i className="fa-solid fa-user"></i>}
                </div>
                
                <div className="notif-content">
                  <h4>{notif.title}</h4>
                  <p>{notif.message}</p>
                  <span className="notif-time">Just now</span>
                </div>
                
                {!notif.isRead && <div className="unread-dot"></div>}
              </div>
            ))
          )}
        </div>
      </div>
    </>,
    document.body
  );
};

export default NotificationPanel;