// src/NotificationContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { initialNotifications } from './notificationData';

// 1. Context create kiya
const NotificationContext = createContext();

// 2. Custom hook export kiya (Error yahin aa raha tha)
export const useNotifications = () => {
  return useContext(NotificationContext);
};

// 3. Provider component
export const NotificationProvider = ({ children }) => {
  // LocalStorage se load karega, agar nahi hai to dummy data
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('clubpilot_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // State change hone pe save kar
  useEffect(() => {
    localStorage.setItem('clubpilot_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const addNotification = (notification) => {
    const newNotif = {
      ...notification,
      id: Date.now(), 
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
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