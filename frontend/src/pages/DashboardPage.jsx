import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Award, BookOpen, CheckCircle2, Save, TrendingUp } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'
import { AnimatedCounter, Reveal, SkeletonCard } from '../components/common/Motion'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { enrollmentService } from '../services/enrollmentService'
import { quizService } from '../services/quizService'
import { getInitials, getStatusBadgeClass } from '../utils/formatters'
import { validateProfile } from '../utils/validation'

export function DashboardPage() {
  const { user, updateProfile } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()

  const [enrollments, setEnrollments] = useState([])
  const [quizResults, setQuizResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [profileErrors, setProfileErrors] = useState({})
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    if (!user) return
    setProfileName(user.fullName || '')
    setProfilePhone(user.phone || '')
    setProfileEmail(user.email || '')

    Promise.all([
      enrollmentService.getByUser(user.id),
      quizService.getMyResults(user.id),
    ])
      .then(([enrollmentsData, resultsData]) => {
        setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : [])
        setQuizResults(Array.isArray(resultsData) ? resultsData : [])
      })
      .catch((err) => {
        setEnrollments([])
        setQuizResults([])
        showToast(err.message, 'danger')
      })
      .finally(() => setLoading(false))
  }, [user])

  const averageScore = useMemo(() => {
    if (quizResults.length === 0) return 0
    const sum = quizResults.reduce((acc, item) => acc + (item.percentage || 0), 0)
    return Math.round(sum / quizResults.length)
  }, [quizResults])

  const approvedCount = useMemo(() => {
    return enrollments.filter((item) => item.status === 'Tasdiqlangan').length
  }, [enrollments])

  async function handleSaveProfile(event) {
    event.preventDefault()
    const payload = {
      fullName: profileName,
      phone: profilePhone,
      email: profileEmail,
    }
    const validation = validateProfile(payload)
    setProfileErrors(validation.errors)

    if (!validation.isValid) {
      showToast(t('validation.required'), 'danger')
      return
    }

    setSavingProfile(true)
    try {
      await updateProfile({
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
      })
      showToast(t('dashboard.profileUpdated'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className="teacher-avatar" style={{ width: 58, height: 58, fontSize: 20 }}>
                {getInitials(user?.fullName)}
              </div>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: 6 }}>
                  @{user?.username} • {user?.role}
                </span>
                <h1 className="section-title">
                  {t('dashboard.hello')}, {user?.fullName}!
                </h1>
                <p className="section-subtitle" style={{ marginTop: 4 }}>
                  {t('dashboard.subtitle')}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/my-courses" className="btn btn-secondary">
                {t('dashboard.openMyCourses')}
              </Link>
              <Link to="/profile" className="btn btn-secondary">
                {t('dashboard.openProfile')}
              </Link>
              <Link to="/courses" className="btn btn-primary">
                {t('dashboard.chooseCourse')}
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="grid-4" style={{ marginBottom: 32 }}>
          <Reveal delay={0}>
            <div className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <BookOpen size={20} color="var(--primary)" />
              </div>
              <div className="stat-value">
                <AnimatedCounter end={enrollments.length} />
              </div>
              <div className="stat-label">{t('dashboard.enrolledCourses')}</div>
            </div>
          </Reveal>

          <Reveal delay={70}>
            <div className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <CheckCircle2 size={20} color="var(--success)" />
              </div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                <AnimatedCounter end={approvedCount} />
              </div>
              <div className="stat-label">{t('dashboard.approvedCourses')}</div>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <Award size={20} color="var(--primary)" />
              </div>
              <div className="stat-value">
                <AnimatedCounter end={quizResults.length} />
              </div>
              <div className="stat-label">{t('dashboard.completedQuizzes')}</div>
            </div>
          </Reveal>

          <Reveal delay={210}>
            <div className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <TrendingUp size={20} color="var(--warning)" />
              </div>
              <div className="stat-value" style={{ color: 'var(--warning)' }}>
                <AnimatedCounter end={averageScore} suffix="%" />
              </div>
              <div className="stat-label">{t('dashboard.avgScore')}</div>
            </div>
          </Reveal>
        </div>

        {loading ? (
          <div className="grid-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <Reveal>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
                    {t('dashboard.myCourses')}
                  </h2>
                  {enrollments.length === 0 ? (
                    <EmptyState
                      title={t('dashboard.myCourses')}
                      description={t('courses.subtitle')}
                      action={
                        <Link to="/courses" className="btn btn-primary btn-sm">
                          {t('home.viewCourses')}
                        </Link>
                      }
                    />
                  ) : (
                    <div className="table-wrap">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>{t('dashboard.course')}</th>
                            <th>{t('dashboard.date')}</th>
                            <th>{t('dashboard.progress')}</th>
                            <th>{t('dashboard.status')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {enrollments.map((item) => {
                            const progress = Math.max(0, Math.min(100, Number(item.progress) || 0))
                            return (
                              <tr key={item.id}>
                                <td>
                                  <Link
                                    to={`/courses/${item.courseId}`}
                                    style={{ fontWeight: 700, color: 'var(--primary)' }}
                                  >
                                    {item.courseTitle}
                                  </Link>
                                </td>
                                <td>{item.enrollmentDate || item.createdAt}</td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div className="progress-track" style={{ flex: 1, minWidth: 70 }}>
                                      <div className="progress-fill" style={{ width: `${progress}%` }} />
                                    </div>
                                    <span className="badge badge-muted tabular-nums">{progress}%</span>
                                  </div>
                                </td>
                                <td>
                                  <span className={getStatusBadgeClass(item.status)}>{item.status}</span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </Reveal>

              <Reveal delay={90}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
                    {t('dashboard.myResults')}
                  </h2>
                  {quizResults.length === 0 ? (
                    <EmptyState
                      title={t('dashboard.myResults')}
                      description={t('quizzes.subtitle')}
                      action={
                        <Link to="/quizzes" className="btn btn-primary btn-sm">
                          {t('nav.quizzes')}
                        </Link>
                      }
                    />
                  ) : (
                    <div className="table-wrap">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>{t('dashboard.quiz')}</th>
                            <th>{t('dashboard.score')}</th>
                            <th>{t('dashboard.date')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {quizResults.map((item) => (
                            <tr key={item.id}>
                              <td style={{ fontWeight: 600 }}>{item.quizTitle}</td>
                              <td>
                                <span className="badge badge-primary tabular-nums">
                                  {item.correctCount}/{item.total} ({item.percentage}%)
                                </span>
                              </td>
                              <td>{item.completedAt}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </Reveal>
            </div>

            <Reveal delay={140}>
              <div className="card" style={{ maxWidth: 620 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>
                  {t('dashboard.profileSettings')}
                </h2>
                <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="profileName">
                        {t('auth.fullName')}
                      </label>
                      <input
                        id="profileName"
                        type="text"
                        className="input"
                        value={profileName}
                        onChange={(e) => {
                          setProfileName(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, fullName: undefined }))
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="profilePhone">
                        {t('auth.phone')}
                      </label>
                      <input
                        id="profilePhone"
                        type="tel"
                        className="input"
                        value={profilePhone}
                        onChange={(e) => {
                          setProfilePhone(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, phone: undefined }))
                        }}
                      />
                      {profileErrors.phone && (
                        <span style={{ display: 'block', marginTop: 5, fontSize: 12, color: 'var(--danger)' }}>
                          {t(profileErrors.phone)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="profileEmail">
                      {t('profile.email')}
                    </label>
                    <input
                      id="profileEmail"
                      type="email"
                      className="input"
                      value={profileEmail}
                      onChange={(e) => {
                        setProfileEmail(e.target.value)
                        setProfileErrors((prev) => ({ ...prev, email: undefined }))
                      }}
                    />
                    {profileErrors.email && (
                      <span style={{ display: 'block', marginTop: 5, fontSize: 12, color: 'var(--danger)' }}>
                        {t(profileErrors.email)}
                      </span>
                    )}
                  </div>

                  {profileErrors.fullName && (
                    <span style={{ fontSize: 12, color: 'var(--danger)' }}>
                      {t(profileErrors.fullName)}
                    </span>
                  )}
                  <div>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingProfile}>
                      <Save size={15} />
                      {savingProfile ? t('auth.loading') : t('dashboard.saveProfile')}
                    </button>
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  )
}
