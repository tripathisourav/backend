import { createBrowserRouter, RouterProvider, routeElement } from 'react-router'
import { Login } from './features/auth/pages/Login.jsx'
import { Register } from './features/auth/pages/Register.jsx'
import { Dashboard } from './features/dashboard/pages/Dashboard.jsx'
import { Feed } from './features/post/pages/Feed.jsx'
import { CollectionsPage } from './features/collections/CollectionsPage.jsx'
import { ReelsPage } from './features/reels/ReelsPage.jsx'
import { StoriesPage } from './features/stories/StoriesPage.jsx'
import { StoryViewer } from './features/stories/StoryViewer.jsx'
import { SearchPage } from './features/search/SearchPage'
import { MessagesPage } from './features/messages/MessagesPage.jsx'
import { ProtectedRoute } from './features/auth/components/ProtectedRoute.jsx'
import { GuestRoute } from './features/auth/components/GuestRoute.jsx'
import { AppShell } from './features/shared/app-shell.jsx'

// Define the router routes
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShell>
          <Dashboard />
        </AppShell>
      </ProtectedRoute>
    ),
  },
  {
    path: '/login',
    element: <GuestRoute><Login /></GuestRoute>,
  },
  {
    path: '/register',
    element: <GuestRoute><Register /></GuestRoute>,
  },
  {
    path: '/feed',
    element: (
      <ProtectedRoute>
        <Feed />
      </ProtectedRoute>
    ),
  },
  {
    path: '/collections',
    element: (
      <ProtectedRoute>
        <CollectionsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/reels',
    element: (
      <ProtectedRoute>
        <ReelsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/stories',
    element: (
      <ProtectedRoute>
        <StoriesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/search',
    element: (
      <ProtectedRoute>
        <SearchPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/messages',
    element: (
      <ProtectedRoute>
        <MessagesPage />
      </ProtectedRoute>
    ),
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App