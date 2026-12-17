export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
}

export const ROLE_LIST = Object.values(ROLES)

export const ENROLLMENT_STATUS = {
  PENDING: 'Kutilmoqda',
  APPROVED: 'Tasdiqlangan',
  CANCELLED: 'Bekor qilindi',
}

export const COURSE_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
}

export const USER_MODEL = {
  id: null,
  fullName: '',
  email: '',
  phone: '',
  password: '',
  role: ROLES.STUDENT,
  isActive: true,
}

export const TEACHER_MODEL = {
  id: null,
  userId: null,
  bio: '',
  specialization: '',
  experience: '',
  photo: '',
}

export const CATEGORY_MODEL = {
  id: null,
  name: '',
  description: '',
  image: '',
}

export const COURSE_MODEL = {
  id: null,
  title: '',
  description: '',
  image: '',
  price: 0,
  duration: '',
  level: '',
  categoryId: null,
  teacherId: null,
  isPublished: true,
}

export const ENROLLMENT_MODEL = {
  id: null,
  studentId: null,
  courseId: null,
  enrollmentDate: '',
  status: ENROLLMENT_STATUS.PENDING,
  progress: 0,
}

export const LESSON_MODEL = {
  id: null,
  courseId: null,
  title: '',
  description: '',
  videoUrl: '',
  order: 0,
}

export const REVIEW_MODEL = {
  id: null,
  studentId: null,
  courseId: null,
  rating: 5,
  comment: '',
}

export const DATABASE_MODELS = [
  USER_MODEL,
  TEACHER_MODEL,
  CATEGORY_MODEL,
  COURSE_MODEL,
  ENROLLMENT_MODEL,
  LESSON_MODEL,
  REVIEW_MODEL,
]
