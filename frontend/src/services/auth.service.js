import { api, getAuthToken, isMockMode, setAuthToken } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { authService as mockAuthService } from './authService'

function extractSession(payload) {
  if (payload?.token) {
    setAuthToken(payload.token)
  }
  return payload?.user || payload
}

export const authApi = {
  async register(payload) {
    if (isMockMode()) {
      return mockAuthService.register(payload)
    }
    const response = await api.post(ENDPOINTS.AUTH.REGISTER, payload)
    return extractSession(response)
  },

  async login(credentials) {
    if (isMockMode()) {
      return mockAuthService.login(credentials)
    }
    const response = await api.post(ENDPOINTS.AUTH.LOGIN, credentials)
    return extractSession(response)
  },

  async getCurrentUser() {
    if (isMockMode()) {
      return mockAuthService.getCurrentUser()
    }
    if (!getAuthToken()) {
      return null
    }
    return api.get(ENDPOINTS.AUTH.ME)
  },

  async me() {
    return authApi.getCurrentUser()
  },

  async updateProfile(payload) {
    if (isMockMode()) {
      return mockAuthService.updateProfile(payload)
    }
    return api.put(ENDPOINTS.STUDENTS.PROFILE, payload)
  },

  async logout() {
    const token = getAuthToken()
    setAuthToken(null)
    mockAuthService.logout()
    if (!isMockMode() && token) {
      await api
        .post(ENDPOINTS.AUTH.LOGOUT, {}, { headers: { Authorization: `Bearer ${token}` } })
        .catch(() => null)
    }
  },
}

export default authApi
