import { RouterProvider } from 'react-router'
import router from './app.routes.jsx'
import { AuthContextProvider } from './features/auth/auth.context'
import SongProvider from './features/home/song.context.jsx'
import MainLayout from './features/home/components/MainLayout.jsx'




function App() {
  return (
    <AuthContextProvider>
      <SongProvider>
        <MainLayout/>
        <RouterProvider router={router} />
      </SongProvider>
    </AuthContextProvider>
  )
}

export default App
