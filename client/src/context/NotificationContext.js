import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch notifications when user is authenticated
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isAuthenticated) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // In a real app, this would be an API call to fetch notifications
        if (process.env.USE_MOCK_DB === 'true') {
          // Mock notifications for demo
          const mockNotifications = [
            {
              id: '1',
              message: 'Coach David commented on your workout',
              type: 'comment',
              read: false,
              createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
              link: '/progress',
            },
            {
              id: '2',
              message: 'New meal plan available',
              type: 'plan',
              read: false,
              createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
              link: '/nutrition',
            },
            {
              id: '3',
              message: 'Workout reminder: Upper Body Strength',
              type: 'reminder',
              read: false,
              createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
              link: '/workout/1',
            },
            {
              id: '4',
              message: 'Your progress report for this week is ready',
              type: 'progress',
              read: true,
              createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
              link: '/progress',
            },
            {
              id: '5',
              message: 'New exercise added to your plan',
              type: 'exercise',
              read: true,
              createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
              link: '/exercises',
            },
          ];
          
          setNotifications(mockNotifications);
          setUnreadCount(mockNotifications.filter(n => !n.read).length);
        } else {
          // In a real app, this would be an API call to fetch notifications
          const response = await api.get('/notifications');
          setNotifications(response.data.notifications);
          setUnreadCount(response.data.notifications.filter(n => !n.read).length);
        }
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
        setError('Failed to load notifications. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
    
    // Set up polling for new notifications (in a real app)
    const intervalId = setInterval(fetchNotifications, 60000); // Poll every minute
    
    return () => clearInterval(intervalId);
  }, [isAuthenticated, user]);

  // Mark a notification as read
  const markAsRead = async (notificationId) => {
    try {
      // Find the notification
      const notification = notifications.find(n => n.id === notificationId);
      if (!notification || notification.read) return;
      
      // In a real app, this would be an API call to mark as read
      if (process.env.USE_MOCK_DB === 'true') {
        // Update local state
        setNotifications(prevNotifications =>
          prevNotifications.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
          )
        );
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      } else {
        // In a real app, this would be an API call to mark as read
        await api.put(`/notifications/${notificationId}/read`);
        
        // Update local state
        setNotifications(prevNotifications =>
          prevNotifications.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
          )
        );
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      setError('Failed to update notification. Please try again later.');
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      // In a real app, this would be an API call to mark all as read
      if (process.env.USE_MOCK_DB === 'true') {
        // Update local state
        setNotifications(prevNotifications =>
          prevNotifications.map(n => ({ ...n, read: true }))
        );
        setUnreadCount(0);
      } else {
        // In a real app, this would be an API call to mark all as read
        await api.put('/notifications/read-all');
        
        // Update local state
        setNotifications(prevNotifications =>
          prevNotifications.map(n => ({ ...n, read: true }))
        );
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      setError('Failed to update notifications. Please try again later.');
    }
  };

  // Delete a notification
  const deleteNotification = async (notificationId) => {
    try {
      // In a real app, this would be an API call to delete the notification
      if (process.env.USE_MOCK_DB === 'true') {
        // Update local state
        const notification = notifications.find(n => n.id === notificationId);
        setNotifications(prevNotifications =>
          prevNotifications.filter(n => n.id !== notificationId)
        );
        if (notification && !notification.read) {
          setUnreadCount(prevCount => Math.max(0, prevCount - 1));
        }
      } else {
        // In a real app, this would be an API call to delete the notification
        await api.delete(`/notifications/${notificationId}`);
        
        // Update local state
        const notification = notifications.find(n => n.id === notificationId);
        setNotifications(prevNotifications =>
          prevNotifications.filter(n => n.id !== notificationId)
        );
        if (notification && !notification.read) {
          setUnreadCount(prevCount => Math.max(0, prevCount - 1));
        }
      }
    } catch (err) {
      console.error('Failed to delete notification:', err);
      setError('Failed to delete notification. Please try again later.');
    }
  };

  // Clear all notifications
  const clearAllNotifications = async () => {
    try {
      // In a real app, this would be an API call to clear all notifications
      if (process.env.USE_MOCK_DB === 'true') {
        // Update local state
        setNotifications([]);
        setUnreadCount(0);
      } else {
        // In a real app, this would be an API call to clear all notifications
        await api.delete('/notifications');
        
        // Update local state
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to clear notifications:', err);
      setError('Failed to clear notifications. Please try again later.');
    }
  };

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
