import { INITIAL_USERS } from '../data/mockData'
import {
  apiClient,
  delay,
  getAuthToken,
  isMockMode,
  readMockCollection,
  setAuthToken,
  writeMockCollection,
} from './apiClient'

const USERS_KEY = 'bilimhub_users_v2'
const CURRENT_USER_KEY = 'bilimhub_current_user'

function sanitizeUser(user) {
  const { password, ...safeUser } = user
  return safeUser
}

export const authService = {
  async login({ identifier, password }) {
    if (!isMockMode()) {
      const data = await apiClient.post('/auth/login', { identifier, password })
      setAuthToken(data.token)
      return data.user
    }

    await delay()
    const users = readMockCollection(USERS_KEY, INITIAL_USERS)
    const normalized = identifier.trim().toLowerCase()
    const found = users.find(
      (user) =>
        user.username?.toLowerCase() === normalized ||
        user.email?.toLowerCase() === normalized
    )

    if (!found || found.password !== password) {
      throw new Error('Username/email yoki parol noto‘g‘ri')
    }

    const safeUser = sanitizeUser(found)
    setAuthToken(`mock-token-${found.id}`)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser))
    return safeUser
  },

  async register({ fullName, username, email, phone, password, courseId }) {
    if (!isMockMode()) {
      const data = await apiClient.post('/auth/register', {
        fullName,
        username,
        email,
        phone,
        password,
        courseId,
      })
      setAuthToken(data.token)
      return data.user
    }

    await delay()
    const users = readMockCollection(USERS_KEY, INITIAL_USERS)
    const normalizedEmail = email.trim().toLowerCase()
    const normalizedUsername = username.trim().toLowerCase()

    const exists = users.some(
      (user) =>
        user.email?.toLowerCase() === normalizedEmail ||
        user.username?.toLowerCase() === normalizedUsername
    )

    if (exists) {
      throw new Error('Bu email yoki username allaqachon band')
    }

    const newUser = {
      id: Date.now(),
      fullName: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      role: 'student',
      isActive: true,
      courseId: courseId || null,
      createdAt: new Date().toISOString().slice(0, 10),
    }

    writeMockCollection(USERS_KEY, [...users, newUser])
    const safeUser = sanitizeUser(newUser)
    setAuthToken(`mock-token-${newUser.id}`)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser))
    return safeUser
  },

  async getCurrentUser() {
    const token = getAuthToken()
    if (!token) {
      return null
    }

    if (!isMockMode()) {
      return apiClient.get('/auth/me')
    }

    const saved = localStorage.getItem(CURRENT_USER_KEY)
    return saved ? JSON.parse(saved) : null
  },

  async updateProfile({ fullName, phone, email }) {
    if (!isMockMode()) {
      return apiClient.put('/students/profile', { fullName, phone, email })
    }

    await delay()
    const saved = localStorage.getItem(CURRENT_USER_KEY)
    const current = saved ? JSON.parse(saved) : null
    if (!current) throw new Error('Avtorizatsiya talab qilinadi')
    const updated = { ...current, fullName, phone, ...(email ? { email } : {}) }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated))
    const users = readMockCollection(USERS_KEY, INITIAL_USERS)
    writeMockCollection(
      USERS_KEY,
      users.map((item) => (String(item.id) === String(current.id) ? { ...item, ...updated } : item))
    )
    return updated
  },

  logout() {
    setAuthToken(null)
    localStorage.removeItem(CURRENT_USER_KEY)
  },
}
