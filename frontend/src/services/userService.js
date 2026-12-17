import { INITIAL_USERS } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const USERS_KEY = 'bilimhub_users_v2'

export const userService = {
  async getAll() {
    if (!isMockMode()) {
      return apiClient.get('/users')
    }

    await delay()
    const users = readMockCollection(USERS_KEY, INITIAL_USERS)
    return users.map(({ password, ...safeUser }) => safeUser)
  },

  async remove(id) {
    if (!isMockMode()) {
      return apiClient.delete(`/users/${id}`)
    }

    await delay()
    const users = readMockCollection(USERS_KEY, INITIAL_USERS)
    writeMockCollection(
      USERS_KEY,
      users.filter((item) => String(item.id) !== String(id))
    )
    return true
  },
}
