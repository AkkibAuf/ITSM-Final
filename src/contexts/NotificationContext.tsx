import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Notification {
  id: string;
  type: 'ticket_assigned' | 'ticket_updated' | 'ticket_resolved' | 'ticket_escalated';
  title: string;
  message: string;
  ticketId: string;
  ticketTitle: string;
  assignedTeam: string;
  assignedTo?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  timestamp: string;
  read: boolean;
  actionUrl: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  clearNotification: (notificationId: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Load notifications from localStorage on app load
    const savedNotifications = localStorage.getItem('itsm_notifications');
    if (savedNotifications) {
      const parsedNotifications = JSON.parse(savedNotifications);
      console.log('🔔 Loaded notifications from localStorage:', parsedNotifications.length);
      setNotifications(parsedNotifications);
    } else {
      console.log('🔔 No notifications found in localStorage');
    }
  }, []);

  useEffect(() => {
    // Save notifications to localStorage whenever they change
    localStorage.setItem('itsm_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = (notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    console.log('🔔 Adding notification to context:', {
      id: newNotification.id,
      assignedTeam: newNotification.assignedTeam,
      ticketId: newNotification.ticketId,
      title: newNotification.title
    });
    
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const clearNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      clearNotification,
      clearAllNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

// Helper function to determine which users should receive notifications
export function getNotificationRecipients(assignedTeam: string, userRole: string): boolean {
  const teamRoleMap: Record<string, string[]> = {
    'Network Team': ['networkadmin', 'networkemp'],
    'Application Support': ['itadmin', 'itemp'],
    'Hardware Team': ['itadmin', 'itemp'],
    'Security Team': ['itadmin', 'itemp'],
    'IT Support Team': ['itadmin', 'itemp'],
    'Database Team': ['itadmin', 'itemp'],
    'Software Team': ['itadmin', 'itemp'],
    'HR Team': ['hr'],
  };

  const allowedRoles = teamRoleMap[assignedTeam] || [];
  return allowedRoles.includes(userRole) || userRole === 'admin';
}

// Helper function to get team members for a specific team
export function getTeamMembers(team: string): Array<{id: string, name: string, email: string, role: string}> {
  const teamMembers: Record<string, Array<{id: string, name: string, email: string, role: string}>> = {
    'Network Team': [
      { id: '4', name: 'Network Admin', email: 'networkadmin@company.com', role: 'networkadmin' },
      { id: '7', name: 'Network Employee', email: 'networkemp@company.com', role: 'networkemp' }
    ],
    'Application Support': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ],
    'Hardware Team': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ],
    'Security Team': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ],
    'IT Support Team': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ],
    'Database Team': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ],
    'HR Team': [
      { id: '5', name: 'HR Manager', email: 'hr@company.com', role: 'hr' }
    ],
    'Software Team': [
      { id: '3', name: 'IT Admin', email: 'aadilmohd6097@gmail.com', role: 'itadmin' },
      { id: '6', name: 'IT Employee', email: 'itemp@company.com', role: 'itemp' }
    ]
  };

  return teamMembers[team] || [];
}

// Email notification function (mock implementation)
export function sendEmailNotification(to: string, subject: string, body: string): Promise<boolean> {
  return new Promise((resolve) => {
    // Simulate email sending
    setTimeout(() => {
      console.log(`📧 Email sent to ${to}:`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${body}`);
      resolve(true);
    }, 1000);
  });
}
