// API Layer: backend auth endpoints se baat karta hai.
// Backend response shape: { success:true, data:{ user } }; services `data` return karte hain.

import { api } from '../../shared/api/client.js'

export async function register(username, email, password) {
  const response = await api.post('/auth/register', { username, email, password })
  return response.data.data
}

export async function login(identifier, password) {
  const response = await api.post('/auth/login', { identifier, password })
  return response.data.data
}

export async function getMe() {
  const response = await api.get('/auth/get-me')
  return response.data.data
}

export async function logout() {
  const response = await api.post('/auth/logout')
  return response.data.data
}
