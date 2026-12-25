import { useNotifications } from './useNotifications.js'
import { apiError } from '../shared/utils/apiError.js'

export default function NotificationList() {
  const { notifications, unreadCount, loading, error, markNotificationRead, markAllNotificationsRead } = useNotifications()

  if (loading) return <p className="page-status" role="status">Loading notifications…</p>
  if (error) return <p className="form-error" role="alert">Could not load notifications: {apiError(error).message}</p>

  return (
    <section className="notification-list">
      <header className="page-heading"><p className="eyebrow">{unreadCount} UNREAD</p><h1>Notifications</h1></header>
      {unreadCount > 0 && <button className="text-button" type="button" onClick={markAllNotificationsRead}>Mark all as read</button>}
      {!notifications.length && <div className="empty-panel"><h2>All caught up</h2><p>New activity will appear here.</p></div>}
      {notifications.map((notification) => (
        <article className={`notification-item${notification.isRead ? '' : ' is-unread'}`} key={notification._id}>
          <div><strong>{notification.sender?.username || 'Someone'}</strong><p>{notification.type === 'follow' ? 'started following you' : notification.type === 'like' ? 'liked your post' : notification.type === 'comment' ? 'commented on your post' : `sent you a ${notification.type} notification`}</p><time dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString()}</time></div>
          {!notification.isRead && <button className="text-button" type="button" onClick={() => markNotificationRead(notification._id)}>Mark read</button>}
        </article>
      ))}
    </section>
  )
}
