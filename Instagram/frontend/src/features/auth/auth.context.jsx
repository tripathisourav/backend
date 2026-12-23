import { createContext, useState } from "react";



export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState('')
    const [loading, setloading] = useState(false)

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setloading }}>
            {children}
        </AuthContext.Provider>
    )
}