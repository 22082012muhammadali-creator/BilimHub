import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle2, TrendingUp } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'
import { AnimatedCounter, Reveal, SkeletonCard } from '../components/common/Motion'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { enrollmentApi } from '../services/enrollment.service'
import { getStatusBadgeClass } from '../utils/formatters'

export function MyCoursesPage() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    enrollmentApi
      .getMyCourses()
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setEnrollments(
          list.filter(
            (item) =>
              String(item.studentId || item.userId) === String(user.id) ||
              String(item.userId) === String(user.id)
          )
        )
      })
      .catch((err) => {
        setEnrollments([])
        showToast(err.message, 'danger')
      })
      .finally(() => setLoading(false))
  }, [user])

  const approvedCount = useMemo(
    () => enrollments.filter((item) => item.status === 'Tasdiqlangan').length,
    [enrollments]
  )

  const averageProgress = useMemo(() => {
    if (enrollments.length === 0) return 0
    const total = enrollments.reduce((sum, item) => sum + (Number(item.progress) || 0), 0)
    return Math.round(total / enrollments.length)
  }, [enrollments])

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t('nav.myCourses')}</span>
              <h1 className="section-title">{t('myCourses.title')}</h1>
              <p className="section-subtitle">{t('myCourses.subtitle')}</p>
            </div>
            <Link to="/courses" className="btn btn-primary">
              {t('myCourses.browse')}
            </Link>
          </div>
        </Reveal>

        <div className="grid-3" style={{ marginBottom: 28 }}>
          <Reveal delay={0}>
            <div className="card card-hover">
              <BookOpen size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={enrollments.length} />
              </div>
              <div className="stat-label">{t('myCourses.total')}</div>
            </div>
          </Reveal>
          <Reveal delay={70}>
            <div className="card card-hover">
              <CheckCircle2 size={18} color="var(--success)" style={{ marginBottom: 8 }} />
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                <AnimatedCounter end={approvedCount} />
              </div>
              <div className="stat-label">{t('dashboard.approvedCourses')}</div>
            </div>
          </Reveal>
          <Reveal delay={140}>
            <div className="card card-hover">
              <TrendingUp size={18} color="var(--warning)" style={{ marginBottom: 8 }} />
              <div className="stat-value" style={{ color: 'var(--warning)' }}>
                <AnimatedCounter end={averageProgress} suffix="%" />
              </div>
              <div className="stat-label">{t('dashboard.progress')}</div>
            </div>
          </Reveal>
        </div>

        {loading ? (
          <div className="grid-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : enrollments.length === 0 ? (
          <EmptyState
            title={t('myCourses.emptyTitle')}
            description={t('myCourses.emptyDesc')}
            action={
              <Link to="/courses" className="btn btn-primary btn-sm">
                {t('myCourses.browse')}
              </Link>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('dashboard.course')}</th>
                  <th>{t('myCourses.enrolledAt')}</th>
                  <th>{t('myCourses.progress')}</th>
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
                      <td>{item.enrollmentDate || item.createdAt || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="progress-track" style={{ flex: 1, minWidth: 90 }}>
                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="badge badge-primary tabular-nums">{progress}%</span>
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
    </section>
  )
}
