import { INITIAL_QUIZ_RESULTS, INITIAL_QUIZZES } from '../data/mockData'
import {
  apiClient,
  delay,
  isMockMode,
  readMockCollection,
  writeMockCollection,
} from './apiClient'

const QUIZ_RESULTS_KEY = 'bilimhub_quiz_results_v2'

export const quizService = {
  async getAll() {
    if (!isMockMode()) {
      return apiClient.get('/quizzes')
    }

    await delay()
    return INITIAL_QUIZZES
  },

  async submitResult({ quizId, quizTitle, userId, studentName, answers, timeSpentSeconds = 0 }) {
    if (!isMockMode()) {
      return apiClient.post(`/quizzes/${quizId}/submit`, {
        answers,
        studentName,
        timeSpentSeconds,
      })
    }

    await delay()
    const quiz = INITIAL_QUIZZES.find((item) => String(item.id) === String(quizId))
    if (!quiz) {
      throw new Error('Test topilmadi')
    }

    const total = quiz.questions.length
    const breakdown = quiz.questions.map((question) => {
      const selectedIndex = answers[question.id] ?? answers[String(question.id)]
      const isCorrect = selectedIndex === question.correctIndex
      return {
        questionId: question.id,
        question: question.question,
        options: question.options,
        selectedIndex: selectedIndex ?? null,
        correctIndex: question.correctIndex,
        isCorrect,
        explanation: question.explanation || '',
      }
    })

    const correctCount = breakdown.filter((b) => b.isCorrect).length
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0
    const result = {
      id: Date.now(),
      quizId,
      quizTitle,
      userId: userId || null,
      studentName: studentName || 'Mehmon',
      correctCount,
      total,
      percentage,
      timeSpentSeconds,
      completedAt: new Date().toISOString().slice(0, 10),
    }

    const existing = readMockCollection(QUIZ_RESULTS_KEY, INITIAL_QUIZ_RESULTS)
    writeMockCollection(QUIZ_RESULTS_KEY, [result, ...existing])
    return {
      ...result,
      breakdown,
    }
  },

  async getAllResults() {
    if (!isMockMode()) {
      return apiClient.get('/quizzes/results')
    }

    await delay()
    return readMockCollection(QUIZ_RESULTS_KEY, INITIAL_QUIZ_RESULTS)
  },

  async getMyResults(userId) {
    if (!isMockMode()) {
      return apiClient.get('/quizzes/results/my')
    }

    await delay()
    const all = readMockCollection(QUIZ_RESULTS_KEY, INITIAL_QUIZ_RESULTS)
    if (!userId) {
      return all
    }
    return all.filter((item) => String(item.userId) === String(userId) || item.userId === null)
  },
}
