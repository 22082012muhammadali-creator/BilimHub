import { api, isMockMode } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { readMockCollection, writeMockCollection } from './apiClient'
import { courseService as mockCourseService } from './courseService'
import { enrollmentService as mockEnrollmentService } from './enrollmentService'
import { platformService as mockPlatformService } from './platformService'
import { teacherService as mockTeacherService } from './teacherService'
import { userService as mockUserService } from './userService'

const CATEGORIES_KEY = 'bilimhub_categories_v1'

export const adminApi = {
  async getStudents() {
    if (isMockMode()) {
      const users = await mockUserService.getAll()
      return users.filter((item) => item.role === 'student')
    }
    return api.get(ENDPOINTS.ADMIN.STUDENTS)
  },

  async getTeachers() {
    if (isMockMode()) {
      return mockTeacherService.getAll()
    }
    return api.get(ENDPOINTS.ADMIN.TEACHERS)
  },

  async getCourses() {
    if (isMockMode()) {
      return mockCourseService.getAll()
    }
    return api.get(ENDPOINTS.ADMIN.COURSES)
  },

  async getCategories() {
    if (!isMockMode()) {
      return api.get(ENDPOINTS.ADMIN.CATEGORIES)
    }
    const courses = await mockCourseService.getAll()
    const derived = [...new Set(courses.map((item) => item.category))]
      .filter(Boolean)
      .map((name, index) => ({ id: index + 1, name, description: '', image: '' }))
    const stored = readMockCollection(CATEGORIES_KEY, derived)
    return stored
  },

  async createCategory(payload) {
    if (!isMockMode()) {
      return api.post(ENDPOINTS.ADMIN.CATEGORIES, payload)
    }
    const existing = await adminApi.getCategories()
    const category = {
      id: Date.now(),
      name: String(payload.name || '').trim(),
      description: String(payload.description || '').trim(),
      image: '',
    }
    writeMockCollection(CATEGORIES_KEY, [category, ...existing])
    return category
  },

  async removeCategory(id) {
    if (!isMockMode()) {
      return api.delete(`${ENDPOINTS.ADMIN.CATEGORIES}/${id}`)
    }
    const existing = await adminApi.getCategories()
    writeMockCollection(CATEGORIES_KEY, existing.filter((item) => String(item.id) !== String(id)))
    return true
  },

  async getEnrollments() {
    if (isMockMode()) {
      return mockEnrollmentService.getAll()
    }
    return api.get(ENDPOINTS.ADMIN.ENROLLMENTS)
  },

  async getStats() {
    if (isMockMode()) {
      return mockPlatformService.getStats()
    }
    return api.get(ENDPOINTS.ADMIN.STATS)
  },
}

export default adminApi
