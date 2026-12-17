import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, CheckCircle2, Clock, RotateCcw, Sparkles, Timer, XCircle } from 'lucide-react'
import { Reveal, SkeletonCard } from '../components/common/Motion'
import { EmptyState } from '../components/common/EmptyState'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { quizService } from '../services/quizService'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function QuizzesPage() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [category, setCategory] = useState('ALL')
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    quizService
      .getAll()
      .then((data) => setQuizzes(Array.isArray(data) ? data : []))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!activeQuiz || result) return undefined

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [activeQuiz, result])

  const categories = useMemo(() => {
    return ['ALL', ...new Set(quizzes.map((q) => q.category))]
  }, [quizzes])

  const filteredQuizzes = useMemo(() => {
    if (category === 'ALL') return quizzes
    return quizzes.filter((q) => q.category === category)
  }, [quizzes, category])

  function startQuiz(quiz) {
    setActiveQuiz(quiz)
    setCurrentIndex(0)
    setAnswers({})
    setResult(null)
    setSecondsLeft((quiz.durationMinutes || 10) * 60)
  }

  function selectAnswer(questionId, optionIndex) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }))
  }

  async function handleFinishQuiz() {
    if (!activeQuiz || submitting) return
    setSubmitting(true)
    const totalSeconds = (activeQuiz.durationMinutes || 10) * 60
    const timeSpentSeconds = Math.max(1, totalSeconds - secondsLeft)

    try {
      const savedResult = await quizService.submitResult({
        quizId: activeQuiz.id,
        quizTitle: activeQuiz.title,
        userId: user?.id || null,
        studentName: user?.fullName || 'Mehmon',
        answers,
        timeSpentSeconds,
      })
      setResult(savedResult)
      showToast(`${t('quizzes.finished')} (${savedResult.percentage}%)`, 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setSubmitting(false)
    }
  }

  function resetToList() {
    setActiveQuiz(null)
    setResult(null)
    setAnswers({})
    setCurrentIndex(0)
  }

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="grid-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </section>
    )
  }

  if (loadError) {
    return (
      <section className="section">
        <div className="container">
          <div className="alert alert-danger">{loadError}</div>
        </div>
      </section>
    )
  }

  if (activeQuiz && result) {
    const pct = result.percentage || 0
    const radius = 50
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (pct / 100) * circumference

    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="card" style={{ textAlign: 'center', padding: 36, marginBottom: 24 }}>
            <div style={{ width: 132, height: 132, margin: '0 auto 18px', position: 'relative' }}>
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-muted)"
                  strokeWidth="10"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={pct >= 70 ? 'var(--success)' : 'var(--primary)'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 66 66)"
                  style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 26,
                  fontWeight: 800,
                }}
                className="tabular-nums"
              >
                {pct}%
              </div>
            </div>

            <h1 className="section-title" style={{ marginBottom: 8 }}>
              {t('quizzes.finished')}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{result.quizTitle}</p>

            <div className="grid-3" style={{ gap: 14, marginBottom: 26 }}>
              <div style={{ padding: 16, background: 'var(--bg-muted)', borderRadius: 12 }}>
                <div className="stat-value">
                  {result.correctCount} / {result.total}
                </div>
                <div className="stat-label">{t('quizzes.correctAnswers')}</div>
              </div>
              <div style={{ padding: 16, background: 'var(--bg-muted)', borderRadius: 12 }}>
                <div className="stat-value">{result.percentage}%</div>
                <div className="stat-label">{t('quizzes.totalScore')}</div>
              </div>
              <div style={{ padding: 16, background: 'var(--bg-muted)', borderRadius: 12 }}>
                <div className="stat-value tabular-nums">
                  {formatTimer(result.timeSpentSeconds || 0)}
                </div>
                <div className="stat-label">{t('quizzes.timeSpent')}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={() => startQuiz(activeQuiz)}>
                <RotateCcw size={15} />
                {t('quizzes.retry')}
              </button>
              <button type="button" className="btn btn-primary" onClick={resetToList}>
                {t('quizzes.otherQuizzes')}
              </button>
            </div>
          </div>

          {Array.isArray(result.breakdown) && result.breakdown.length > 0 && (
            <div className="card">
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>
                {t('quizzes.reviewAnswers')}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {result.breakdown.map((item, idx) => (
                  <div
                    key={item.questionId}
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      border: `1px solid ${item.isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
                      background: item.isCorrect ? 'var(--bg-success-soft)' : 'var(--bg-danger-soft)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      {item.isCorrect ? (
                        <CheckCircle2 size={17} color="var(--success)" />
                      ) : (
                        <XCircle size={17} color="var(--danger)" />
                      )}
                      <strong style={{ fontSize: 14.5 }}>
                        {idx + 1}. {item.question}
                      </strong>
                    </div>
                    <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      {t('quizzes.yourAnswer')}:{' '}
                      <strong>
                        {item.selectedIndex !== null ? item.options[item.selectedIndex] : '-'}
                      </strong>
                      {!item.isCorrect && (
                        <>
                          {' '}
                          • {t('quizzes.correctOption')}:{' '}
                          <strong style={{ color: 'var(--success)' }}>
                            {item.options[item.correctIndex]}
                          </strong>
                        </>
                      )}
                    </p>
                    {item.explanation && (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    )
  }

  if (activeQuiz) {
    const question = activeQuiz.questions[currentIndex]
    const total = activeQuiz.questions.length
    const answeredCount = Object.keys(answers).length
    const progress = Math.round(((currentIndex + 1) / total) * 100)
    const selectedOption = answers[question.id]

    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 740 }}>
          <div className="card">
            <div className="course-meta" style={{ marginBottom: 14 }}>
              <span className="badge badge-primary">{activeQuiz.title}</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span
                  className={secondsLeft < 60 ? 'badge badge-danger' : 'badge badge-muted'}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  <Timer size={14} />
                  {formatTimer(secondsLeft)}
                </span>
                <span className="badge badge-muted">
                  {t('quizzes.question')} {currentIndex + 1} / {total}
                </span>
              </div>
            </div>

            <div className="progress-track" style={{ marginBottom: 16 }}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
              {activeQuiz.questions.map((q, idx) => {
                const isDone = answers[q.id] !== undefined
                const isCurrent = idx === currentIndex
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      border: isCurrent ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      background: isDone ? 'var(--bg-accent-soft)' : 'var(--bg-muted)',
                      color: isDone || isCurrent ? 'var(--primary)' : 'var(--text-muted)',
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20, lineHeight: 1.4 }}>
              {question.question}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 26 }}>
              {question.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => selectAnswer(question.id, index)}
                  className={selectedOption === index ? 'quiz-option selected' : 'quiz-option'}
                >
                  <span className="quiz-letter">{LETTERS[index] || index + 1}</span>
                  <span>{option}</span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={resetToList}>
                {t('quizzes.cancel')}
              </button>

              <div style={{ display: 'flex', gap: 10 }}>
                {currentIndex > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setCurrentIndex((prev) => prev - 1)}
                  >
                    {t('quizzes.prev')}
                  </button>
                )}

                {currentIndex < total - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={selectedOption === undefined}
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                  >
                    {t('quizzes.next')}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={answeredCount < total || submitting}
                    onClick={handleFinishQuiz}
                  >
                    {submitting ? '...' : t('quizzes.finish')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t('nav.quizzes')}</span>
              <h1 className="section-title">{t('quizzes.title')}</h1>
              <p className="section-subtitle">{t('quizzes.subtitle')}</p>
            </div>
          </div>
        </Reveal>

        <div className="filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={category === cat ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setCategory(cat)}
            >
              {cat === 'ALL' ? t('courses.all') : cat}
            </button>
          ))}
        </div>

        {filteredQuizzes.length === 0 ? (
          <EmptyState title={t('quizzes.title')} description={t('quizzes.subtitle')} />
        ) : (
          <div className="grid-3">
            {filteredQuizzes.map((quiz, idx) => (
            <Reveal key={quiz.id} delay={idx * 90}>
              <article className="card card-hover course-card">
                <div className="course-banner course-banner-code">
                  <span className="badge badge-primary">{quiz.category}</span>
                  <span className="badge badge-muted">{quiz.difficulty || 'O‘rta'}</span>
                </div>

                <div className="course-card-body">
                  <div className="course-info-row">
                    <span className="course-info-item">
                      <Clock size={14} color="var(--primary)" />
                      {quiz.durationMinutes} {t('quizzes.minutes')}
                    </span>
                    <span className="course-info-item">
                      <Sparkles size={14} color="var(--success)" />
                      {quiz.questions.length} {t('quizzes.question').toLowerCase()}
                    </span>
                  </div>

                  <h3 className="course-title">{quiz.title}</h3>
                  <p className="course-desc">{t('quizzes.instantResult')}</p>

                  <div className="course-footer">
                    <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 600 }}>
                      {t('quizzes.withExplanation')}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => startQuiz(quiz)}
                    >
                      {t('quizzes.startQuiz')}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
