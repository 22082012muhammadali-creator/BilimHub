export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  COURSES: {
    LIST: '/courses',
    DETAIL: (id) => `/courses/${id}`,
    REVIEWS: (id) => `/courses/${id}/reviews`,
    CATEGORIES: '/categories',
  },
  TEACHERS: {
    LIST: '/teachers',
    DETAIL: (id) => `/teachers/${id}`,
    COURSES: (id) => `/teachers/${id}/courses`,
  },
  STUDENTS: {
    PROFILE: '/students/profile',
    MY_COURSES: '/students/my-courses',
    HISTORY: '/students/history',
  },
  ENROLLMENTS: {
    CREATE: '/enrollments',
    MY_COURSES: '/enrollments/my-courses',
    UPDATE: (id) => `/enrollments/${id}`,
  },
  ADMIN: {
    STUDENTS: '/admin/students',
    TEACHERS: '/admin/teachers',
    COURSES: '/admin/courses',
    CATEGORIES: '/admin/categories',
    ENROLLMENTS: '/admin/enrollments',
    STATS: '/admin/stats',
  },
}
