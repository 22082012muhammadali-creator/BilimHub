import { api, isMockMode } from '../api/axios'
import { ENDPOINTS } from '../api/endpoints'
import { teacherService as mockTeacherService } from './teacherService'
import { courseService as mockCourseService } from './courseService'

export const teacherApi = {
  getAll(params) {
    if (isMockMode()) {
      return mockTeacherService.getAll()
    }
    return api.get(ENDPOINTS.TEACHERS.LIST, { params })
  },

  async getById(id) {
    if (isMockMode()) {
      const teachers = await mockTeacherService.getAll()
      const teacher = teachers.find((item) => String(item.id) === String(id))
      if (!teacher) {
        throw new Error('O‘qituvchi topilmadi')
      }
      return teacher
    }
    return api.get(ENDPOINTS.TEACHERS.DETAIL(id))
  },

  async getCourses(teacherId) {
    if (isMockMode()) {
      const courses = await mockCourseService.getAll()
      return courses.filter((item) => String(item.teacherId) === String(teacherId))
    }
    return api.get(ENDPOINTS.TEACHERS.COURSES(teacherId))
  },

  create(payload) {
    if (isMockMode()) {
      return mockTeacherService.create(payload)
    }
    return api.post(ENDPOINTS.TEACHERS.LIST, payload)
  },

  update(id, payload) {
    if (isMockMode()) {
      return mockTeacherService.update(id, payload)
    }
    return api.put(ENDPOINTS.TEACHERS.DETAIL(id), payload)
  },

  remove(id) {
    if (isMockMode()) {
      return mockTeacherService.remove(id)
    }
    return api.delete(ENDPOINTS.TEACHERS.DETAIL(id))
  },
}

export default teacherApi
