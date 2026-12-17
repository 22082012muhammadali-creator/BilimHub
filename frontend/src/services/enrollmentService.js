import { ENDPOINTS } from '../api/endpoints'
import { INITIAL_ENROLLMENTS } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const ENROLLMENTS_KEY = 'bilimhub_enrollments'

export const enrollmentService = {
  async getAll() {
    if (!isMockMode()) {
      return apiClient.get(ENDPOINTS.ADMIN.ENROLLMENTS)
    }

    await delay()
    return readMockCollection(ENROLLMENTS_KEY, INITIAL_ENROLLMENTS)
  },

  async getByUser(userId) {
    if (!isMockMode()) {
      return apiClient.get(ENDPOINTS.ENROLLMENTS.MY_COURSES)
    }

    await delay()
    const all = readMockCollection(ENROLLMENTS_KEY, INITIAL_ENROLLMENTS)
    return all.filter((item) => String(item.userId) === String(userId))
  },

  async create(payload) {
    if (!isMockMode()) {
      return apiClient.post('/enrollments', payload)
    }

    await delay()
    const all = readMockCollection(ENROLLMENTS_KEY, INITIAL_ENROLLMENTS)
    const newEnrollment = {
      id: Date.now(),
      studentId: payload.studentId || payload.userId || null,
      userId: payload.userId || payload.studentId || null,
      studentName: payload.studentName,
      studentPhone: payload.studentPhone,
      courseId: payload.courseId,
      courseTitle: payload.courseTitle,
      enrollmentDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Kutilmoqda',
      progress: 0,
      notes: payload.notes || '',
    }
    writeMockCollection(ENROLLMENTS_KEY, [newEnrollment, ...all])
    return newEnrollment
  },

  async updateStatus(id, status) {
    if (!isMockMode()) {
      return apiClient.patch(`/enrollments/${id}`, { status })
    }

    await delay()
    const all = readMockCollection(ENROLLMENTS_KEY, INITIAL_ENROLLMENTS)
    const updated = all.map((item) =>
      String(item.id) === String(id) ? { ...item, status } : item
    )
    writeMockCollection(ENROLLMENTS_KEY, updated)
    return updated.find((item) => String(item.id) === String(id))
  },

  async updateProgress(id, progress) {
    const safeProgress = Math.max(0, Math.min(100, Number(progress) || 0))
    if (!isMockMode()) {
      return apiClient.patch(`/enrollments/${id}`, { progress: safeProgress })
    }

    await delay()
    const all = readMockCollection(ENROLLMENTS_KEY, INITIAL_ENROLLMENTS)
    const updated = all.map((item) =>
      String(item.id) === String(id) ? { ...item, progress: safeProgress } : item
    )
    writeMockCollection(ENROLLMENTS_KEY, updated)
    return updated.find((item) => String(item.id) === String(id))
  },
}
