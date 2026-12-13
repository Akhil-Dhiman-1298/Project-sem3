import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const NotificationContext = createContext();
export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  const [dbUserId, setDbUserId] = useState(null);
  const username = sessionStorage.getItem('username');

  useEffect(() => {
    if (!username) return;

    const fetchRealId = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/members');
        if (res.ok) {
          const members = await res.json();
          const me = members.find(m => m.username === username);
          if (me) {
            setDbUserId(me.id); 
          }
        }
      } catch (err) {
        console.error("Error finding user ID:", err);
      }
    };
    
    fetchRealId();
  }, [username]);

  const fetchNotifications = useCallback(async () => {
    if (!dbUserId) return; 
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/${dbUserId}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }, [dbUserId]);

  useEffect(() => {
    if (dbUserId) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 5000);
      return () => clearInterval(interval);
    }
  }, [dbUserId, fetchNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    try {
      await fetch(`http://localhost:5000/api/notifications/${id}/read`, { method: 'PATCH' });
    } catch (err) { console.error(err); }
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const addNotification = async (notification) => {
    const newNotif = { ...notification, id: Date.now(), isRead: false, createdAt: new Date().toISOString() };
    setNotifications(prev => [newNotif, ...prev]);

    try {
      await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: notification.user_id || dbUserId, 
          type: notification.type,
          title: notification.title,
          message: notification.message,
          link: notification.link
        })
      });
    } catch (err) {
      console.error("Failed to save notification", err);
    }
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      isPanelOpen,
      setIsPanelOpen,
      markAsRead,
      markAllAsRead,
      addNotification
    }}>
      {children}
    </NotificationContext.Provider>
  );
};