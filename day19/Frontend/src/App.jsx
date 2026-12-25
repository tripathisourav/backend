import { createElement, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AuthProvider } from './features/auth/AuthProvider.jsx'
import { Login } from './features/auth/pages/Login.jsx'
import { Register } from './features/auth/pages/Register.jsx'
import ProtectedRoute from './features/auth/components/ProtectedRoute.jsx'
import GuestRoute from './features/auth/components/GuestRoute.jsx'
import Dashboard from './features/dashboard/Dashboard.jsx'
import Feed from './features/post/pages/Feed.jsx'
import CreatePostPage from './features/post/pages/CreatePostPage.jsx'
import CollectionsPage from './features/collections/CollectionsPage.jsx'
import ReelsPage from './features/reels/ReelsPage.jsx'
import StoriesPage from './features/stories/StoriesPage.jsx'
import SearchPage from './features/search/SearchPage.jsx'
import MessagesPage from './features/messages/MessagesPage.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import HiddenWordsPage from './features/settings/HiddenWordsPage.jsx'
import CloseFriendsManager from './features/stories/CloseFriendsManager.jsx'
import StoryViewer from './features/stories/StoryViewer.jsx'
import NotificationList from './features/notifications/NotificationList.jsx'
import { NotificationProvider } from './features/notifications/NotificationContext.jsx'
import AppShell from './features/shared/app-shell.jsx'
import { ThemeProvider } from './features/shared/ThemeContext.jsx'

const page = (Component) => (
  <ProtectedRoute>
    <AppShell>
      {createElement(Component)}
    </AppShell>
  </ProtectedRoute>
)

const router = createBrowserRouter([
  { path: '/', element: page(Dashboard) },
  { path: '/feed', element: page(Feed) },
  { path: '/create', element: page(CreatePostPage) },
  { path: '/search', element: page(SearchPage) },
  { path: '/reels', element: page(ReelsPage) },
  { path: '/stories', element: page(StoriesPage) },
  { path: '/messages', element: page(MessagesPage) },
  { path: '/notifications', element: page(NotificationList) },
  { path: '/stories/view/:userId', element: page(StoryViewer) },
  { path: '/collections', element: page(CollectionsPage) },
  { path: '/settings', element: page(SettingsPage) },
  { path: '/settings/hidden-words', element: page(HiddenWordsPage) },
  { path: '/settings/close-friends', element: page(CloseFriendsManager) },
  { path: '/login', element: <GuestRoute><Login /></GuestRoute> },
  { path: '/register', element: <GuestRoute><Register /></GuestRoute> },
])

function App() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { retry: 1, refetchOnWindowFocus: false },
    },
  }))

  return (
    <AuthProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <NotificationProvider>
            <RouterProvider router={router} />
          </NotificationProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
