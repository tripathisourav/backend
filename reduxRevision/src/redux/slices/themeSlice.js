import { createSlice } from "@reduxjs/toolkit";

export const themeSlice = createSlice({
    name: 'theme',
    initialState: {
        value: 'light'
    },
    reducers: {
        changeThemetoLight: (state) => {
            state.value = 'light'
        },
        changeThemetoDark: (state) => {
            state.value = 'dark'
        },
        changeThemetoBrown: (state) => {
            state.value = 'brown'
        }
    }
})

export const { changeThemetoLight, changeThemetoDark, changeThemetoBrown } = themeSlice.actions
export default themeSlice.reducer