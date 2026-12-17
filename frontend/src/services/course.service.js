import { api, isMockMode } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { courseService as mockCourseService } from './courseService'

export const courseApi = {
  getAll(params) {
    if (isMockMode()) {
      return mockCourseService.getAll()
    }
    return api.get(ENDPOINTS.COURSES.LIST, { params })
  },

  getById(id) {
    if (isMockMode()) {
      return mockCourseService.getById(id)
    }
    return api.get(ENDPOINTS.COURSES.DETAIL(id))
  },

  getReviews(courseId) {
    if (isMockMode()) {
      return mockCourseService.getReviews(courseId)
    }
    return api.get(ENDPOINTS.COURSES.REVIEWS(courseId))
  },

  addReview(courseId, payload) {
    if (isMockMode()) {
      return mockCourseService.addReview(courseId, payload)
    }
    return api.post(ENDPOINTS.COURSES.REVIEWS(courseId), payload)
  },

  async getCategories() {
    if (!isMockMode()) {
      return api.get(ENDPOINTS.COURSES.CATEGORIES)
    }
    const courses = await mockCourseService.getAll()
    return [...new Set(courses.map((item) => item.category))]
      .filter(Boolean)
      .map((name, index) => ({ id: index + 1, name, description: '', image: '' }))
  },

  create(payload) {
    if (isMockMode()) {
      return mockCourseService.create(payload)
    }
    return api.post(ENDPOINTS.COURSES.LIST, payload)
  },

  update(id, payload) {
    if (isMockMode()) {
      return mockCourseService.update(id, payload)
    }
    return api.put(ENDPOINTS.COURSES.DETAIL(id), payload)
  },

  remove(id) {
    if (isMockMode()) {
      return mockCourseService.remove(id)
    }
    return api.delete(ENDPOINTS.COURSES.DETAIL(id))
  },
}

export default courseApi
