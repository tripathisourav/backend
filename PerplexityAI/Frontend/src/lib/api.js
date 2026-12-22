import axios from "axios";

const ENV_API_URL = import.meta.env.VITE_API_URL;
const DEFAULT_API_URL = "http://localhost:3001";

export const API_URL = String(ENV_API_URL || DEFAULT_API_URL).replace(/\/$/, "");

export const api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
});

let unauthorizedHandler = null;

/** Registered from the app shell so the axios layer can clear auth state. */
export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

const AUTH_PROBES = ["/auth/get-me", "/auth/login", "/auth/register"];

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url ?? "";
        const isProbe = AUTH_PROBES.some((path) => url.includes(path));

        if (status === 401 && !isProbe) {
            unauthorizedHandler?.();
        }

        return Promise.reject(error);
    }
);

/** Extracts a human readable message from an axios/fetch error. */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.data?.message ||
        error?.message ||
        fallback
    );
}

/** Fetch available models from the API. */
export async function getModels() {
    const { data } = await api.get("/api/models");
    return data;
}

export default api;
