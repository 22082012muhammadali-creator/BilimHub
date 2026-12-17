import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  User,
  Users,
} from 'lucide-react'
import { Reveal, SkeletonCard } from '../components/common/Motion'
import { FieldError } from '../components/forms/FieldError'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { courseService } from '../services/courseService'
import { enrollmentService } from '../services/enrollmentService'
import { formatPrice, getInitials } from '../utils/formatters'
import { validateEnrollment, validateReview } from '../utils/validation'

export function CourseDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()

  const [course, setCourse] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openModule, setOpenModule] = useState(0)

  const [studentName, setStudentName] = useState('')
  const [studentPhone, setStudentPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })
  const [enrollErrors, setEnrollErrors] = useState({})

  const [reviewAuthor, setReviewAuthor] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewErrors, setReviewErrors] = useState({})

  useEffect(() => {
    if (user) {
      setStudentName(user.fullName || '')
      setStudentPhone(user.phone || '')
      setReviewAuthor(user.fullName || '')
    }
  }, [user])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      courseService.getById(id),
      courseService.getReviews(id).catch((err) => {
        showToast(err.message, 'danger')
        return []
      }),
    ])
      .then(([courseData, reviewsData]) => {
        setCourse(courseData)
        setReviews(reviewsData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  async function handleEnroll(event) {
    event.preventDefault()
    setFeedback({ type: '', text: '' })

    const validation = validateEnrollment({
      studentName,
      studentPhone,
      courseId: course.id,
    })
    setEnrollErrors(validation.errors)

    if (!validation.isValid) {
      setFeedback({ type: 'danger', text: t('validation.required') })
      return
    }

    setSubmitting(true)
    try {
      await enrollmentService.create({
        studentId: user?.id || null,
        userId: user?.id || null,
        studentName: studentName.trim(),
        studentPhone: studentPhone.trim(),
        notes: notes.trim(),
        courseId: course.id,
        courseTitle: course.title,
        enrollmentDate: new Date().toISOString().slice(0, 10),
        status: 'Kutilmoqda',
        progress: 0,
      })
      setNotes('')
      setFeedback({
        type: 'success',
        text: t('courses.enrollSuccess'),
      })
      showToast(t('courses.enrollSuccess'), 'success')
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
      showToast(err.message, 'danger')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault()
    const author = user?.fullName || reviewAuthor.trim()
    const validation = validateReview({
      authorName: author,
      rating: reviewRating,
      comment: reviewComment,
    })
    setReviewErrors(validation.errors)

    if (!validation.isValid) {
      showToast(t('validation.required'), 'danger')
      return
    }

    setReviewLoading(true)
    try {
      const created = await courseService.addReview(course.id, {
        studentId: user?.id || null,
        authorName: author,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      setReviews((prev) => [created, ...prev])
      setReviewComment('')
      showToast(t('courses.reviewSuccess'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setReviewLoading(false)
    }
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

  if (error || !course) {
    return (
      <section className="section">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
          <Link to="/courses" className="btn btn-secondary">
            <ArrowLeft size={16} />
            {t('courses.backToCourses')}
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <Link to="/courses" className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={15} />
          {t('courses.backToCourses')}
        </Link>

        <div className="hero-grid" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Reveal>
              <div className="card">
                <div className="course-meta" style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{course.category}</span>
                    <span className="badge badge-muted">{course.level}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 13.5 }}>
                    <span className="course-info-item" style={{ color: '#f59e0b', fontWeight: 700 }}>
                      <Star size={15} fill="#f59e0b" />
                      {course.rating ?? 0}
                    </span>
                    <span className="course-info-item" style={{ color: 'var(--text-muted)' }}>
                      <Users size={15} />
                      {course.studentsCount || 0} {t('courses.students')}
                    </span>
                  </div>
                </div>

                <h1 className="section-title" style={{ marginBottom: 12 }}>
                  {course.title}
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{course.description}</p>

                <div className="grid-2" style={{ gap: 14, marginBottom: 28 }}>
                  <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                    <div className="course-info-item" style={{ marginBottom: 4 }}>
                      <Clock size={15} color="var(--primary)" />
                      {t('courses.duration')}
                    </div>
                    <strong>{course.duration}</strong>
                  </div>
                  <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                    <div className="course-info-item" style={{ marginBottom: 4 }}>
                      <BookOpen size={15} color="var(--primary)" />
                      {t('courses.lessonsCount')}
                    </div>
                    <strong>
                      {course.lessonsCount} {t('courses.lessons')}
                    </strong>
                  </div>
                  <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                    <div className="course-info-item" style={{ marginBottom: 4 }}>
                      <User size={15} color="var(--primary)" />
                      {t('courses.mentor')}
                    </div>
                    <strong>{course.teacherName}</strong>
                  </div>
                  <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                    <div className="course-info-item" style={{ marginBottom: 4 }}>
                      <Calendar size={15} color="var(--primary)" />
                      {t('courses.schedule')}
                    </div>
                    <strong>{course.schedule}</strong>
                  </div>
                </div>

                <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 14 }}>
                  {t('courses.curriculum')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(course.modules || []).map((moduleItem, index) => {
                    const isOpen = openModule === index
                    return (
                      <div
                        key={moduleItem}
                        className={isOpen ? 'accordion-item open' : 'accordion-item'}
                      >
                        <button
                          type="button"
                          className="accordion-trigger"
                          onClick={() => setOpenModule(isOpen ? -1 : index)}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <CheckCircle2 size={18} color="var(--primary)" />
                            <span>
                              {index + 1}. {moduleItem}
                            </span>
                          </span>
                          <ChevronDown size={17} className="accordion-chevron" />
                        </button>
                        {isOpen && (
                          <div className="accordion-body">
                            {t('courses.moduleHint', { num: index + 1 })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                  <MessageSquare size={20} color="var(--primary)" />
                  <h2 style={{ fontSize: 19, fontWeight: 800 }}>
                    {t('courses.reviewsTitle')} ({reviews.length})
                  </h2>
                </div>

                <form
                  noValidate
                  onSubmit={handleReviewSubmit}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    padding: 16,
                    background: 'var(--bg-muted)',
                    borderRadius: 14,
                    marginBottom: 20,
                  }}
                >
                  <div className="grid-2" style={{ gap: 12 }}>
                    {!user && (
                      <input
                        type="text"
                        className="input"
                        placeholder={t('courses.fullName')}
                        value={reviewAuthor}
                        onChange={(e) => {
                          setReviewAuthor(e.target.value)
                          setReviewErrors((prev) => ({ ...prev, authorName: undefined }))
                        }}
                      />
                    )}
                    <FieldError message={reviewErrors.authorName} t={t} />
                    <select
                      className="select"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                    >
                      <option value={5}>★★★★★ (5 / 5)</option>
                      <option value={4}>★★★★☆ (4 / 5)</option>
                      <option value={3}>★★★☆☆ (3 / 5)</option>
                    </select>
                  </div>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 180 }}>
                          <input
                            type="text"
                            className="input"
                            placeholder={t('courses.reviewPlaceholder')}
                            value={reviewComment}
                            onChange={(e) => {
                              setReviewComment(e.target.value)
                              setReviewErrors((prev) => ({ ...prev, comment: undefined }))
                            }}
                          />
                          <FieldError message={reviewErrors.comment} t={t} />
                          <FieldError message={reviewErrors.rating} t={t} />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={reviewLoading}>
                          <Send size={15} />
                        </button>
                      </div>
                </form>

                {reviews.length === 0 ? (
                  <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                    {t('courses.noReviews')}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          padding: 14,
                          border: '1px solid var(--border-color)',
                          borderRadius: 12,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 6,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="user-chip-avatar" style={{ width: 26, height: 26 }}>
                              {getInitials(rev.authorName)}
                            </span>
                            <strong style={{ fontSize: 14 }}>{rev.authorName}</strong>
                          </div>
                          <span style={{ color: '#f59e0b', fontSize: 13, fontWeight: 700 }}>
                            {'★'.repeat(rev.rating)}
                          </span>
                        </div>
                        <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{rev.comment}</p>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{rev.createdAt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="card" style={{ position: 'sticky', top: 92 }}>
              <div style={{ marginBottom: 18 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {t('courses.priceLabel')}
                </span>
                <div style={{ fontSize: 30, fontWeight: 800 }} className="tabular-nums">
                  {formatPrice(course.price)}{' '}
                  <span className="price-unit" style={{ fontSize: 14 }}>
                    / {t('courses.perMonth')}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 14,
                  background: 'var(--bg-muted)',
                  borderRadius: 12,
                  marginBottom: 18,
                  fontSize: 13,
                }}
              >
                <span className="course-info-item">
                  <ShieldCheck size={15} color="var(--success)" />
                  {t('courses.guarantee1')}
                </span>
                <span className="course-info-item">
                  <Award size={15} color="var(--primary)" />
                  {t('courses.guarantee2')}
                </span>
              </div>

              {feedback.text && (
                <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>
              )}

              <form noValidate onSubmit={handleEnroll} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="studentName">
                    {t('courses.fullName')}
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    className="input"
                    placeholder="Ali Valiyev"
                    value={studentName}
                    onChange={(event) => {
                      setStudentName(event.target.value)
                      setEnrollErrors((prev) => ({ ...prev, studentName: undefined }))
                    }}
                  />
                  <FieldError message={enrollErrors.studentName} t={t} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="studentPhone">
                    {t('courses.phone')}
                  </label>
                  <input
                    id="studentPhone"
                    type="tel"
                    className="input"
                    placeholder="+998 90 123 45 67"
                    value={studentPhone}
                    onChange={(event) => {
                      setStudentPhone(event.target.value)
                      setEnrollErrors((prev) => ({ ...prev, studentPhone: undefined }))
                    }}
                  />
                  <FieldError message={enrollErrors.studentPhone} t={t} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="enrollNotes">
                    {t('courses.noteLabel')}
                  </label>
                  <input
                    id="enrollNotes"
                    type="text"
                    className="input"
                    placeholder={t('courses.notePlaceholder')}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? t('courses.submitting') : t('courses.enrollBtn')}
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
