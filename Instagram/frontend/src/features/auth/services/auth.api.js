import axios from 'axios'

const api = axios.create({
    baseUrl: 'http://localhost:3000/api/auth',
    withCredentials: true
})


export async function login(username, email, password){
    try{
        const res = await api.post('/login', {
            username,
            password
        })
        return res;
    } catch(err){
        throw err
    }
}


export async function register(username, email, password){
    try{
        const res = await api.post('/register', {
            username,
            email,
            password
        })
        return res;
    } catch(err){
        throw err
    }
}


export async function getMe(){
    try{
        const res = api.get('/get-me')
        return res.data;
    } catch(err){
        throw err
    }
}