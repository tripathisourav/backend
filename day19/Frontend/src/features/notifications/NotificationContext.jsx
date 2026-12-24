import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { asyncHandler } from '../common/asyncHandler';

// Context type definitions
export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'story_view' | 'message';

export interface Notification {
    _id: string;
    recipient: string;
    sender: {
        _id: string;
        username: string;
        profileImage: string;
    };
    type: NotificationType;
    relatedId?: string;
    relatedModel?: 'Post' | 'Comment' | 'User' | 'Story';
    isRead: boolean;
    createdAt: string;
}

export interface NotificationContextValue {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;
    markNotificationRead: (notificationId: string) => Promise<void>;
    markAllNotificationsRead: () => Promise<void>;
    refetch: () => Promise<void>;
}

// Create the context with default values
const NotificationContext = createContext<NotificationContextValue>({
    notifications: [],
    unreadCount: 0,
    loading: false,
    markNotificationRead: async () => {},
    markAllNotificationsRead: async () => {},
    refetch: async () => {},
});

export const useNotifications = (): NotificationContextValue => useContext(NotificationContext);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState<any>(null);

    const userId = localStorage.getItem('userId');

    // Fetch notifications from the server
    const fetchNotifications = async () => {
        if (!userId) return;

        setLoading(true);
        try {
            const response = await fetch('/api/notifications?limit=20', {
                credentials: 'include',
            });

            if (!response.ok) throw new Error('Failed to fetch notifications');

            const data = await response.json();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    // Mark a single notification as read
    const markNotificationRead = async (notificationId: string) => {
        try {
            await fetch(`/api/notifications/${notificationId}/read`, {
                method: 'PUT',
                credentials: 'include',
            });
            setNotifications(prev =>
                prev.map(n => (n._id === notificationId ? { ...n, isRead: true } : n))
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    // Mark all notifications as read
    const markAllNotificationsRead = async () => {
        try {
            await fetch('/api/notifications/read-all', {
                method: 'PUT',
                credentials: 'include',
            });
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    // Re-fetch notifications
    const refetch = async () => {
        await fetchNotifications();
    };

    // Socket.io event listener for real-time notifications
    useEffect(() => {
        if (!userId) return;

        const newSocket = io('http://localhost:3000', {
            auth: {
                token: localStorage.getItem('token'),
            },
            withCredentials: true,
        });

        setSocket(newSocket);

        // Listen for new notifications
        newSocket.on('newNotification', (notification: Notification) => {
            setNotifications(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
        });

        // Listen for read status updates
        newSocket.on('notificationRead', (notificationId: string) => {
            setNotifications(prev =>
                prev.map(n => (n._id === notificationId ? { ...n, isRead: true } : n))
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        });

        // Cleanup on unmount
        return () => {
            newSocket.disconnect();
        };
    }, [userId]);

    useEffect(() => {
        fetchNotifications();
    }, [userId]);

    return (
        <NotificationContext.Value
            notifications={notifications}
            unreadCount={unreadCount}
            loading={loading}
            markNotificationRead={markNotificationRead}
            markAllNotificationsRead={markAllNotificationsRead}
            refetch={refetch}
        />
    );
};