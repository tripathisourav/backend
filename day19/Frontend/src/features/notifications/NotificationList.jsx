import { useContext } from 'react';
import { useNotificationBellIcon } from '../../common/hooks/useNotificationBellIcon';
import { NotificationContext } from './NotificationContext';
import { sendSuccess } from '../../common/response';

const NotificationList: React.FC = () => {
    const { notifications, unreadCount, loading, markNotificationRead, markAllNotificationsRead } = useContext(NotificationContext);

    if (loading) {
        return (
            <div className="notification-loading">
                Loading notifications...
            </div>
        );
    }

    if (notifications.length === 0 && unreadCount === 0) {
        return (
            <div className="empty-notifications">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
                <p>No notifications</p>
            </div>
        );
    }

    const unreadNotifications = notifications.filter((n) => !n.isRead);

    return (
        <div className="notification-list" style={{ maxHeight: '400px', overflowY: 'auto', border: '1px solid var(--border-style)', borderRadius: 'var(--radius-sm)', background: 'var(--surface)', padding: 'var(--space-md)' }}>
            <div className="notification-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)' }}>Notifications</h3>
                <button
                    onClick={markAllNotificationsRead}
                    className="btn btn-link text-primary small"
                    style={{ fontSize: '0.75rem', padding: 0, background: 'transparent', border: 'none' }}
                >
                    Mark all as read
                </button>
            </div>

            {unreadNotifications.length > 0 && (
                <div className="notification-unread-badge" style={{ background: 'var(--violet)', color: 'var(--void)', fontSize: '0.625rem', fontWeight: 600, padding: '0 var(--space-xs)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-sm)', minWidth: '1.2em', textAlign: 'center' }}>
                    {unreadNotifications.length}+
                </div>
            )}

            {notifications.map((notification) => (
                <div
                    key={notification._id}
                    className="notification-item"
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 'var(--space-sm)',
                        padding: 'var(--space-sm) 0',
                        borderBottom: '1px solid var(--border-style)',
                        cursor: 'pointer',
                    }}
                    onClick={() => {
                        // Navigate based on notification type
                        // In a full implementation, this would navigate to the related content
                    }}
                >
                    <div
                        className="notification-icon"
                        style={{
                            width: '32px',
                            height: '32px',
                            flexShrink: 0,
                            borderRadius: 'var(--radius-md)',
                            background: notification.type === 'follow' ? 'var(--ecto)' : 'var(--surface)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.25rem',
                            color: notification.type === 'follow' ? 'var(--void)' : 'var(--violet)',
                        }}
                    >
                        {getNotificationIcon(notification.type)}
                    </div>
                    <div className="notification-content" style={{ flexGrow: 1, minWidth: 0 }}>
                        <p className="notification-message" style={{ fontSize: '0.75rem', color: 'var(--text)', marginBottom: 'var(--space-xxs)' }}>
                            {getNotificationMessage(notification)}
                        </p>
                        <p className="notification-time" style={{ fontSize: '0.625rem', color: 'var(--muted-text)' }}>
                            {getRelativeTime(notification.createdAt)}
                        </p>
                    </div>
                    <button
                        className="btn btn-link text-secondary tiny"
                        style={{ fontSize: '0.625rem', padding: 0, background: 'transparent', border: 'none', marginLeft: 'auto', width: 'auto' }}
                        onClick={(e) => {
                            e.stopPropagation();
                            markNotificationRead(notification._id);
                        }}
                    >
                        Mark read
                    </button>
                </div>
            ))}

            {loading && (
                <div className="notification-loading-more" style={{ textAlign: 'center', padding: 'var(--space-sm)', fontSize: '0.75rem', color: 'var(--muted-text)' }}>
                    Loading more...
                </div>
            )}
        </div>
    );
};

// Helper functions
const getNotificationIcon = (type: string) => {
    switch (type) {
        case 'like':
            return '♥';
        case 'comment':
            return ' commenting...'[0]; // placeholder
        case 'follow':
            return '●';
        case 'mention':
            return '@';
        case 'story_view':
            return '👁';
        case 'message':
            return '💬';
        default:
            return '•';
    }
};

const getNotificationMessage = (notification: any) => {
    const senderName = notification.sender?.username || 'Someone';
    switch (notification.type) {
        case 'like':
            return `${senderName} liked your post`;
        case 'comment':
            return `${senderName} commented on your post`;
        case 'follow':
            return `${senderName} started following you`;
        case 'mention':
            return `${senderName} mentioned you`;
        case 'story_view':
            return `${senderName} viewed your story`;
        case 'message':
            return `${senderName} sent you a message`;
        default:
            return 'New notification';
    }
};

const getRelativeTime = (createdAt: string) => {
    const date = new Date(createdAt);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    if (diffMinutes > 0) return `${diffMinutes}m ago`;
    return 'just now';
};

export default NotificationList;