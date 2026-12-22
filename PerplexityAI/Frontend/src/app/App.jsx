import { useEffect, useRef } from "react";
import { RouterProvider } from "react-router";
import { Toaster } from "sonner";
import { router } from "./router";
import ErrorBoundary from "./providers/ErrorBoundary";
import { useAuth } from "../features/auth/hooks/useAuth";
import { setUnauthorizedHandler } from "../lib/api";
import { logout } from "../features/auth/auth.slice";
import { useDispatch } from "react-redux";

const App = () => {
    const dispatch = useDispatch();
    const { handleGetMe } = useAuth();
    const didInit = useRef(false);

    useEffect(() => {
        if (didInit.current) return;
        didInit.current = true;
        handleGetMe();
    }, [handleGetMe]);

    useEffect(() => {
        setUnauthorizedHandler(() => dispatch(logout()));
        return () => setUnauthorizedHandler(null);
    }, [dispatch]);

    return (
        <ErrorBoundary>
            <RouterProvider router={router} />
            <Toaster position="bottom-right" theme="dark" richColors closeButton />
        </ErrorBoundary>
    );
};

export default App;

