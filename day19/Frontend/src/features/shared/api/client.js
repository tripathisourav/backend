import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
})

let refreshRequest

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const isAuthRequest = /\/auth\/(login|register|refresh|logout|logout-all)(\/|$)/.test(request?.url || '')

    if (error.response?.status !== 401 || !request || request._retry || isAuthRequest) {
      return Promise.reject(error)
    }

    request._retry = true
    refreshRequest ||= api.post('/auth/refresh').finally(() => {
      refreshRequest = null
    })

    try {
      await refreshRequest
      return api(request)
    } catch {
      return Promise.reject(error)
    }
  },
)
