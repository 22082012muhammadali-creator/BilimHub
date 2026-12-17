import axios from 'axios'

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

export const TOKEN_KEY = 'bilimhub_token'
export const UNAUTHORIZED_EVENT = 'bilimhub:unauthorized'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export function isMockMode() {
  return import.meta.env.VITE_USE_MOCK !== 'false'
}

export function isApiConfigured() {
  return Boolean(import.meta.env.VITE_API_URL)
}

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

const STATUS_MESSAGES = {
  400: 'Noto‘g‘ri ma’lumot yuborildi',
  401: 'Avtorizatsiya talab qilinadi. Qaytadan kiring.',
  403: 'Bu amalni bajarish huquqingiz yo‘q',
  404: 'So‘ralgan ma’lumot topilmadi',
  500: 'Server xatoligi yuz berdi. Iltimos, keyinroq urinib ko‘ring.',
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const payload = response.data

    if (payload && typeof payload === 'object' && !Array.isArray(payload) && 'success' in payload) {
      if (payload.success === false) {
        throw new ApiError(payload.message || 'So‘rov bajarilmadi', response.status, payload)
      }
      return payload.data === undefined ? payload : payload.data
    }

    return payload
  },
  (error) => {
    const status = error.response?.status
    const payload = error.response?.data
    const message =
      payload?.message ||
      (typeof payload?.error === 'string' ? payload.error : null) ||
      STATUS_MESSAGES[status] ||
      error.message ||
      'Server bilan bog‘lanishda xatolik yuz berdi'

    if (status === 401) {
      const hadToken = Boolean(getAuthToken())
      setAuthToken(null)
      if (hadToken && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
      }
    }

    return Promise.reject(new ApiError(message, status, payload))
  }
)

export default api
