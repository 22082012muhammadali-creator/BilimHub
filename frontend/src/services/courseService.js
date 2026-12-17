import { INITIAL_COURSES, INITIAL_REVIEWS } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const COURSES_KEY = 'bilimhub_courses_v2'
const REVIEWS_KEY = 'bilimhub_reviews_v2'

export const courseService = {
  async getAll() {
    if (!isMockMode()) {
      return apiClient.get('/courses')
    }

    await delay()
    return readMockCollection(COURSES_KEY, INITIAL_COURSES)
  },

  async getById(id) {
    if (!isMockMode()) {
      return apiClient.get(`/courses/${id}`)
    }

    await delay()
    const courses = readMockCollection(COURSES_KEY, INITIAL_COURSES)
    const course = courses.find((item) => String(item.id) === String(id))
    if (!course) {
      throw new Error('Kurs topilmadi')
    }
    return course
  },

  async create(payload) {
    if (!isMockMode()) {
      return apiClient.post('/courses', payload)
    }

    await delay()
    const courses = readMockCollection(COURSES_KEY, INITIAL_COURSES)
    const newCourse = {
      ...payload,
      id: Date.now(),
      price: Number(payload.price),
      lessonsCount: Number(payload.lessonsCount || 36),
      rating: 4.9,
      studentsCount: 0,
    }
    writeMockCollection(COURSES_KEY, [newCourse, ...courses])
    return newCourse
  },

  async update(id, payload) {
    if (!isMockMode()) {
      return apiClient.put(`/courses/${id}`, payload)
    }

    await delay()
    const courses = readMockCollection(COURSES_KEY, INITIAL_COURSES)
    const updated = courses.map((item) =>
      String(item.id) === String(id) ? { ...item, ...payload } : item
    )
    writeMockCollection(COURSES_KEY, updated)
    return updated.find((item) => String(item.id) === String(id))
  },

  async remove(id) {
    if (!isMockMode()) {
      return apiClient.delete(`/courses/${id}`)
    }

    await delay()
    const courses = readMockCollection(COURSES_KEY, INITIAL_COURSES)
    writeMockCollection(
      COURSES_KEY,
      courses.filter((item) => String(item.id) !== String(id))
    )
    return true
  },

  async getReviews(courseId) {
    if (!isMockMode()) {
      return apiClient.get(`/courses/${courseId}/reviews`)
    }

    await delay()
    const all = readMockCollection(REVIEWS_KEY, INITIAL_REVIEWS)
    return all.filter((item) => String(item.courseId) === String(courseId))
  },

  async addReview(courseId, payload) {
    if (!isMockMode()) {
      return apiClient.post(`/courses/${courseId}/reviews`, payload)
    }

    await delay()
    const all = readMockCollection(REVIEWS_KEY, INITIAL_REVIEWS)
    const review = {
      id: Date.now(),
      courseId: Number(courseId),
      studentId: payload.studentId || null,
      authorName: payload.authorName,
      rating: Number(payload.rating || 5),
      comment: payload.comment,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    writeMockCollection(REVIEWS_KEY, [review, ...all])
    return review
  },
}
