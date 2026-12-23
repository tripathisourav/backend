import { createBrowserRouter } from 'react-router-dom'
import Login from '../src/features/auth/pages/Login'
import Register from './features/auth/pages/Register'

const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login/>
    },
    {
        path: '/register',
        element: <Register/>
    },
    {
        path: '/',
        element: <h1>Welcome to Home Page</h1>
    }
])

export default router
