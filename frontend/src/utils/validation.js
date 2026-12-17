import { ENROLLMENT_STATUS } from '../constants/models'

export const VALIDATION_KEYS = {
  required: 'validation.required',
  fullName: 'validation.fullName',
  username: 'validation.username',
  email: 'validation.email',
  phone: 'validation.phone',
  password: 'validation.password',
  passwordMatch: 'validation.passwordMatch',
  course: 'validation.course',
  comment: 'validation.comment',
  rating: 'validation.rating',
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === ''
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim())
}

export function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return digits.length === 12 && digits.startsWith('998')
    ? true
    : digits.length === 9
}

function result(errors) {
  return { errors, isValid: Object.keys(errors).length === 0 }
}

export function validateRegistration(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.fullName) || String(data.fullName).trim().length < 3) {
    errors.fullName = VALIDATION_KEYS.fullName
  }
  if (isBlank(data.username) || String(data.username).trim().length < 3) {
    errors.username = VALIDATION_KEYS.username
  }
  if (!isValidEmail(data.email)) {
    errors.email = VALIDATION_KEYS.email
  }
  if (!isValidPhone(data.phone)) {
    errors.phone = VALIDATION_KEYS.phone
  }
  if (String(data.password || '').length < 6) {
    errors.password = VALIDATION_KEYS.password
  }
  if (data.confirmPassword !== data.password) {
    errors.confirmPassword = VALIDATION_KEYS.passwordMatch
  }
  return result(errors)
}

export function validateLogin(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.identifier)) {
    errors.identifier = VALIDATION_KEYS.required
  }
  if (isBlank(data.password)) {
    errors.password = VALIDATION_KEYS.required
  }

  return result(errors)
}

export function validateEnrollment(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.studentName) || String(data.studentName).trim().length < 3) {
    errors.studentName = VALIDATION_KEYS.fullName
  }
  if (!isValidPhone(data.studentPhone)) {
    errors.studentPhone = VALIDATION_KEYS.phone
  }
  if (isBlank(data.courseId)) {
    errors.courseId = VALIDATION_KEYS.course
  }

  return result(errors)
}

export function validateProfile(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.fullName) || String(data.fullName).trim().length < 3) {
    errors.fullName = VALIDATION_KEYS.fullName
  }
  if (!isValidPhone(data.phone)) {
    errors.phone = VALIDATION_KEYS.phone
  }
  if (!isBlank(data.email) && !isValidEmail(data.email)) {
    errors.email = VALIDATION_KEYS.email
  }

  return result(errors)
}

export function validateReview(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.authorName) || String(data.authorName).trim().length < 3) {
    errors.authorName = VALIDATION_KEYS.fullName
  }
  if (isBlank(data.comment) || String(data.comment).trim().length < 5) {
    errors.comment = VALIDATION_KEYS.comment
  }
  const rating = Number(data.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = VALIDATION_KEYS.rating
  }

  return result(errors)
}

export function validateEnrollmentStatus(status) {
  return Object.values(ENROLLMENT_STATUS).includes(status)
}

export function validateCoursePayload(values) {
  const errors = {}
  const data = values || {}

  if (isBlank(data.title)) errors.title = VALIDATION_KEYS.required
  if (isBlank(data.description)) errors.description = VALIDATION_KEYS.required
  if (Number(data.price) < 0) errors.price = VALIDATION_KEYS.required
  if (isBlank(data.categoryId) && isBlank(data.category)) errors.categoryId = VALIDATION_KEYS.course
  if (isBlank(data.teacherId) && isBlank(data.teacherName)) errors.teacherId = VALIDATION_KEYS.required

  return result(errors)
}
