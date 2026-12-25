import { useCallback, useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import { useAuth } from '../auth/hooks/useAuth.js'
import { api } from '../shared/api/client.js'
import { NotificationContext } from './notification.context.js'

const notificationQueryKey = ['notifications']
const emptyNotifications = []

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: notificationQueryKey,
    queryFn: async () => (await api.get('/notifications', { params: { limit: 30 } })).data.data.notifications || [],
    enabled: Boolean(user),
  })
  const notifications = data ?? emptyNotifications

  useEffect(() => {
    if (!user) return undefined
    const socket = io(import.meta.env.VITE_SOCKET_URL || undefined, { withCredentials: true })
    socket.on('newNotification', () => {
      queryClient.invalidateQueries({ queryKey: notificationQueryKey })
    })
    return () => socket.disconnect()
  }, [queryClient, user])

  const markNotificationRead = useCallback(async (notificationId) => {
    await api.put(`/notifications/${notificationId}/read`)
    await queryClient.invalidateQueries({ queryKey: notificationQueryKey })
  }, [queryClient])

  const markAllNotificationsRead = useCallback(async () => {
    await api.put('/notifications/read-all')
    await queryClient.invalidateQueries({ queryKey: notificationQueryKey })
  }, [queryClient])

  const value = useMemo(() => ({
    notifications,
    unreadCount: notifications.filter((notification) => !notification.isRead).length,
    loading: isLoading,
    error,
    markNotificationRead,
    markAllNotificationsRead,
    refetch,
  }), [notifications, isLoading, error, markNotificationRead, markAllNotificationsRead, refetch])

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}
