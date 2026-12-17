import { INITIAL_COURSES, INITIAL_TEACHERS, INITIAL_USERS } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const CONSULTATIONS_KEY = 'bilimhub_consultations_v2'

export const platformService = {
  async getStats() {
    if (!isMockMode()) {
      return apiClient.get('/stats')
    }

    await delay()
    const courses = readMockCollection('bilimhub_courses_v2', INITIAL_COURSES)
    const teachers = readMockCollection('bilimhub_teachers_v2', INITIAL_TEACHERS)
    const users = readMockCollection('bilimhub_users_v2', INITIAL_USERS)
    const graduates = teachers.reduce((sum, t) => sum + Number(t.studentsCount || 0), 0)

    return {
      graduates: graduates || 1650,
      activeCourses: courses.length,
      teachers: teachers.length,
      students: users.filter((u) => u.role === 'student').length,
      employmentRate: 92,
      rating: 4.9,
    }
  },

  async createConsultation(payload) {
    if (!isMockMode()) {
      return apiClient.post('/consultations', payload)
    }

    await delay()
    const existing = readMockCollection(CONSULTATIONS_KEY, [])
    const item = {
      id: Date.now(),
      ...payload,
      status: 'Yangi',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    writeMockCollection(CONSULTATIONS_KEY, [item, ...existing])
    return item
  },

  async getConsultations() {
    if (!isMockMode()) {
      return apiClient.get('/consultations')
    }

    await delay()
    return readMockCollection(CONSULTATIONS_KEY, [])
  },
}
