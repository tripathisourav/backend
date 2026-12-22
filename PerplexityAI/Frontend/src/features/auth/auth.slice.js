import { createSlice } from "@reduxjs/toolkit";

export const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        loading: false,
        initialized: false,
        error: null,
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        setInitialized: (state, action) => {
            state.initialized = action.payload;
        },
        /** Clears the session without bouncing the app back to a loading state. */
        logout: (state) => {
            state.user = null;
            state.error = null;
            state.loading = false;
            state.initialized = true;
        },
    },
});

export const { setUser, setLoading, setError, setInitialized, logout } = authSlice.actions;
export default authSlice.reducer;
