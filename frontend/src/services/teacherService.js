import { INITIAL_TEACHERS } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const TEACHERS_KEY = 'bilimhub_teachers_v2'

export const teacherService = {
  async getAll() {
    if (!isMockMode()) {
      return apiClient.get('/teachers')
    }

    await delay()
    return readMockCollection(TEACHERS_KEY, INITIAL_TEACHERS)
  },

  async create(payload) {
    if (!isMockMode()) {
      return apiClient.post('/teachers', payload)
    }

    await delay()
    const teachers = readMockCollection(TEACHERS_KEY, INITIAL_TEACHERS)
    const skills = Array.isArray(payload.skills)
      ? payload.skills
      : String(payload.specialty || '')
          .split(/[&,]/)
          .map((s) => s.trim())
          .filter(Boolean)

    const newTeacher = {
      ...payload,
      id: Date.now(),
      studentsCount: Number(payload.studentsCount || 50),
      rating: 4.9,
      skills,
    }
    writeMockCollection(TEACHERS_KEY, [newTeacher, ...teachers])
    return newTeacher
  },

  async update(id, payload) {
    if (!isMockMode()) {
      return apiClient.put(`/teachers/${id}`, payload)
    }

    await delay()
    const teachers = readMockCollection(TEACHERS_KEY, INITIAL_TEACHERS)
    const updated = teachers.map((item) =>
      String(item.id) === String(id) ? { ...item, ...payload } : item
    )
    writeMockCollection(TEACHERS_KEY, updated)
    return updated.find((item) => String(item.id) === String(id))
  },

  async remove(id) {
    if (!isMockMode()) {
      return apiClient.delete(`/teachers/${id}`)
    }

    await delay()
    const teachers = readMockCollection(TEACHERS_KEY, INITIAL_TEACHERS)
    writeMockCollection(
      TEACHERS_KEY,
      teachers.filter((item) => String(item.id) !== String(id))
    )
    return true
  },
}
