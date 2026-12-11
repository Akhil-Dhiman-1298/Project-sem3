import React, { createContext, useState, useContext, useEffect } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // 🔥 FIX: Fetch username instead of ID
  const currentUser = sessionStorage.getItem('username'); 

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!currentUser) return; 
      
      try {
        // Now we pass the username in the URL
        const res = await fetch(`http://localhost:5000/api/notifications/${currentUser}`);
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    fetchNotifications();
  }, [currentUser]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    try {
      await fetch(`http://localhost:5000/api/notifications/${id}/read`, { method: 'PATCH' });
    } catch (err) {
      console.error("Error updating read status", err);
    }
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const addNotification = async (notification) => {
    const newNotif = { 
      ...notification, 
      id: Date.now(), 
      isRead: false, 
      createdAt: new Date().toISOString() 
    };
    
    setNotifications(prev => [newNotif, ...prev]);

    try {
      await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: notification.user_id || currentUser, 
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