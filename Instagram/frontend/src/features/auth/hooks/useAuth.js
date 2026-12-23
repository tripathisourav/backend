import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, getMe } from "../services/auth.api"


export const useAuth = async () => {


    const context = useContext(AuthContext)

    const { user, setUser, loading, setLoading } = context

    async function handleLogin(username, password) {
        setLoading(true)

        try{
            login(username, password)
            .then(res => {
                setUser(res.user)
                setLoading(false)
                return res
            })
        } catch(err){
            setUser(null)
        } 
    }

    async function handleRegister(username, email, password) {
        setLoading(true)

        try{
            register(username, email, password)
            .then(res => {
                setUser(res.user)
                setLoading(false)
                return res
            })
        } catch(err){
            setUser(null)
        } 
    }

    return { user, setUser, loading, setLoading, handleLogin, handleRegister }
}