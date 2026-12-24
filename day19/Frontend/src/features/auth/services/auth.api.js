// API Layer: backend auth endpoints se baat karta hai.
// Backend response shape: { success:true, data:{ user } }; services `data` return karte hain.

import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const api = axios.create({
  baseURL: `${apiBaseUrl}/auth`,
  withCredentials: true, // cookies bhejne/lena allow karta hai
})

export async function register(username, email, password) {
  const response = await api.post('/register', { username, email, password })
  return response.data.data
}

export async function login(identifier, password) {
  const response = await api.post('/login', { identifier, password })
  return response.data.data
}

export async function getMe() {
  const response = await api.get('/get-me')
  return response.data.data
}
