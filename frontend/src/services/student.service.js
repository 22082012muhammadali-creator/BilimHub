import { api, isMockMode } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { authService as mockAuthService } from './authService'
import { enrollmentService as mockEnrollmentService } from './enrollmentService'

export const studentApi = {
  async getProfile() {
    if (isMockMode()) {
      return mockAuthService.getCurrentUser()
    }
    return api.get(ENDPOINTS.STUDENTS.PROFILE)
  },

  async updateProfile(payload) {
    if (isMockMode()) {
      return mockAuthService.updateProfile(payload)
    }
    return api.put(ENDPOINTS.STUDENTS.PROFILE, payload)
  },

  async getEnrolledCourses(studentId) {
    if (isMockMode()) {
      return mockEnrollmentService.getByUser(studentId)
    }
    return api.get(ENDPOINTS.STUDENTS.MY_COURSES)
  },

  async getHistory(studentId) {
    if (isMockMode()) {
      const all = await mockEnrollmentService.getByUser(studentId)
      return [...all].reverse()
    }
    return api.get(ENDPOINTS.STUDENTS.HISTORY)
  },
}

export default studentApi
