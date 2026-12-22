import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { getErrorMessage } from "../../../lib/api";
import { disconnectSocket } from "../../../lib/socket";
import { setUser, setLoading, setError, setInitialized, logout as logoutAction } from "../auth.slice";

const LOGIN_FALLBACK = "Login failed. Please try again.";
const REGISTER_FALLBACK = "Registration failed. Please try again.";
const ME_FALLBACK = "Could not load your session.";

/**
 * Auth actions wired to the shared axios instance (`src/lib/api.js`).
 * Every handler returns either a result object or `null` on failure.
 */
export function useAuth() {
    const dispatch = useDispatch();
    const { user, loading, initialized, error } = useSelector((state) => state.auth);

    const handleGetMe = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));
        try {
            const { data } = await api.get("/api/auth/get-me");
            dispatch(setUser(data?.user ?? null));
            return data;
        } catch (requestError) {
            dispatch(setUser(null));
            if (requestError?.response?.status !== 401) {
                dispatch(setError(getErrorMessage(requestError, ME_FALLBACK)));
            }
            return null;
        } finally {
            dispatch(setInitialized(true));
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    const handleLogin = useCallback(
        async ({ email, password }) => {
            dispatch(setLoading(true));
            dispatch(setError(null));
            try {
                const { data } = await api.post("/api/auth/login", { email, password });
                dispatch(setUser(data?.user ?? null));
                dispatch(setInitialized(true));
                return { success: true, user: data?.user ?? null };
            } catch (requestError) {
                dispatch(setError(getErrorMessage(requestError, LOGIN_FALLBACK)));
                return null;
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch]
    );

    const handleRegister = useCallback(
        async ({ username, email, password }) => {
            dispatch(setLoading(true));
            dispatch(setError(null));
            try {
                const { data } = await api.post("/api/auth/register", { username, email, password });
                return { success: true, user: data?.user ?? null, emailSent: data?.emailSent !== false };
            } catch (requestError) {
                const message = getErrorMessage(requestError, REGISTER_FALLBACK);
                dispatch(setError(message));
                return { success: false, message };
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch]
    );

    const handleLogout = useCallback(async () => {
        try {
            await api.post("/api/auth/logout");
        } catch {
            // Logging out locally still makes sense if the request fails.
        } finally {
            disconnectSocket();
            dispatch(logoutAction());
        }
        return { success: true };
    }, [dispatch]);

    const handleResendVerification = useCallback(
        async (email) => {
            try {
                const { data } = await api.post("/api/auth/resend-email", { email });
                return { success: true, emailSent: data?.emailSent !== false };
            } catch (requestError) {
                const message = getErrorMessage(requestError, "Could not resend the verification email.");
                dispatch(setError(message));
                return { success: false, message };
            }
        },
        [dispatch]
    );

    const handleForgotPassword = useCallback(
        async (email) => {
            try {
                const { data } = await api.post("/api/auth/forgot-password", { email });
                return { success: true, message: data?.message ?? "" };
            } catch (requestError) {
                const message = getErrorMessage(requestError, "Could not start the password reset.");
                dispatch(setError(message));
                return { success: false, message };
            }
        },
        [dispatch]
    );

    const handleResetPassword = useCallback(
        async ({ token, password }) => {
            try {
                const { data } = await api.post("/api/auth/reset-password", { token, password });
                if (data?.user) {
                    dispatch(setUser(data.user));
                    dispatch(setInitialized(true));
                }
                return { success: true, user: data?.user ?? null };
            } catch (requestError) {
                const message = getErrorMessage(requestError, "Could not reset your password.");
                dispatch(setError(message));
                return { success: false, message };
            }
        },
        [dispatch]
    );

    return {
        user,
        loading,
        initialized,
        error,
        handleGetMe,
        handleLogin,
        handleRegister,
        handleLogout,
        handleResendVerification,
        handleForgotPassword,
        handleResetPassword,
    };
}

export default useAuth;
