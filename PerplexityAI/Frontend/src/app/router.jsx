import { createBrowserRouter, Navigate } from "react-router";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";
import VerifyEmailSuccess from "../features/auth/pages/VerifyEmailSuccess";
import Dashboard from "../features/chat/pages/Dashboard";
import Protected from "../features/auth/components/Protected";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
    { path: "/login", element: <Login /> },
    { path: "/register", element: <Register /> },
    { path: "/forgot-password", element: <ForgotPassword /> },
    { path: "/reset-password", element: <ResetPassword /> },
    { path: "/verify-email-success", element: <VerifyEmailSuccess /> },
    {
        path: "/",
        element: (
            <Protected>
                <Dashboard />
            </Protected>
        ),
    },
    {
        path: "/chat/:chatId",
        element: (
            <Protected>
                <Dashboard />
            </Protected>
        ),
    },
    { path: "/dashboard", element: <Navigate to="/" replace /> },
    { path: "*", element: <NotFound /> },
]);

export default router;
