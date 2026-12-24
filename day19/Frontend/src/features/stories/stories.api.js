// API Layer: story endpoints se baat karta hai.
// Backend response shape: { success:true, data, nextCursor? }; services `data` return karta hai.

import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const api = axios.create({
  baseURL: `${apiBaseUrl}/stories`,
  withCredentials: true, // cookies bhejne/lena allow karta hai
})

// Get user's close friends list
export async function getCloseFriends() {
  const response = await api.get('/close-friends')
  return response.data.data.closeFriends
}

// Add user to close friends
export async function addCloseFriend(userId) {
  const response = await api.post('/close-friends', { userId })
  return response.data.data.closeFriends
}

// Remove user from close friends
export async function removeCloseFriend(userId) {
  const response = await api.delete(`/close-friends/${userId}`)
  return response.data.data.closeFriends
}

// Create a new story
export async function createStory(storyData) {
  const response = await api.post('/', storyData)
  return response.data.data.story
}

// Get stories for a user with close friends filtering
export async function getStories(userId, options = {}) {
  const { viewerId, ...otherOptions } = options
  const params = new URLSearchParams()
  if (viewerId) {
    params.append('viewerId', viewerId)
  }
  const queryString = otherOptions.cursor ? `?cursor=${otherOptions.cursor}` : ''
  const response = await api.get(`/${userId}${queryString}${params.toString() ? '&' + params.toString() : ''}`)
  return response.data.data
}

// Get public stories feed with close friends filtering
export async function getPublicStories(options = {}) {
  const { viewerId, ...otherOptions } = options
  const params = new URLSearchParams()
  if (viewerId) {
    params.append('viewerId', viewerId)
  }
  const queryString = otherOptions.cursor ? `?cursor=${otherOptions.cursor}` : ''
  const response = await api.get(`/${queryString}${params.toString() ? '&' + params.toString() : ''}`)
  return response.data.data
}