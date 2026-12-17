import { api, API_BASE_URL, getAuthToken, isMockMode, setAuthToken } from '../api/axios'

export { getAuthToken, isMockMode, setAuthToken } from '../api/axios'

export function getApiBaseUrl() {
  return API_BASE_URL
}

export function delay(ms = 160) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function readMockCollection(key, initialValue) {
  const raw = localStorage.getItem(key)
  if (raw) {
    return JSON.parse(raw)
  }
  localStorage.setItem(key, JSON.stringify(initialValue))
  return initialValue
}

export function writeMockCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
  return data
}

export const apiClient = {
  get: (endpoint, config) => api.get(endpoint, config),
  post: (endpoint, body, config) => api.post(endpoint, body, config),
  put: (endpoint, body, config) => api.put(endpoint, body, config),
  patch: (endpoint, body, config) => api.patch(endpoint, body, config),
  delete: (endpoint, config) => api.delete(endpoint, config),
}
