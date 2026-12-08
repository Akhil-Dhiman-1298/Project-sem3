// src/NotificationContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // 🔥 Dynamic User ID (Login ke baad sessionStorage me save hoga)
  const userId = sessionStorage.getItem('userId') || 1; 

  // Jab bhi userId change ho ya page load ho, notifications fetch karo
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/notifications/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };
    if (userId) fetchNotifications();
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Mark Single Notification as Read
  const markAsRead = async (id) => {
    // Optimistic UI Update (Fauran UI me read ho jayega)
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
    // Backend API call
    try {
      await fetch(`http://localhost:5000/api/notifications/${id}/read`, { method: 'PATCH' });
    } catch (err) {
      console.error("Error updating read status", err);
    }
  };

  // Mark All Notifications as Read
  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    // Note: Agar tu chahe toh backend API me ek loop chala sakta hai, par abhi local UI update rakh le
  };

  // Add Notification (Agar frontend se koi custom notif add karna ho)
  const addNotification = async (notification) => {
    const newNotif = { 
      ...notification, 
      id: Date.now(), 
      isRead: false, 
      createdAt: new Date().toISOString() 
    };
    
    // UI me foran add karo
    setNotifications(prev => [newNotif, ...prev]);

    // Backend me save karo
    try {
      await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: notification.user_id || userId, 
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