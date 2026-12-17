import { api, isMockMode } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { enrollmentService as mockEnrollmentService } from './enrollmentService'

export const enrollmentApi = {
  async create(payload) {
    if (isMockMode()) {
      return mockEnrollmentService.create(payload)
    }
    return api.post(ENDPOINTS.ENROLLMENTS.CREATE, payload)
  },

  async getMyCourses() {
    if (isMockMode()) {
      return mockEnrollmentService.getAll()
    }
    return api.get(ENDPOINTS.ENROLLMENTS.MY_COURSES)
  },

  async getAll() {
    if (isMockMode()) {
      return mockEnrollmentService.getAll()
    }
    return api.get(ENDPOINTS.ADMIN.ENROLLMENTS)
  },

  async updateStatus(id, status) {
    if (isMockMode()) {
      return mockEnrollmentService.updateStatus(id, status)
    }
    return api.patch(ENDPOINTS.ENROLLMENTS.UPDATE(id), { status })
  },

  async updateProgress(id, progress) {
    if (isMockMode()) {
      return mockEnrollmentService.updateProgress(id, progress)
    }
    return api.patch(ENDPOINTS.ENROLLMENTS.UPDATE(id), { progress })
  },
}

export default enrollmentApi
