import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Eye, EyeOff, GraduationCap, Lock, Mail, Phone, Sparkles, User } from 'lucide-react'
import { Reveal } from '../components/common/Motion'
import { FieldError } from '../components/forms/FieldError'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { isMockMode } from '../api/axios'
import { courseService } from '../services/courseService'
import { validateLogin, validateRegistration } from '../utils/validation'

export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [courseId, setCourseId] = useState('')
  const [courses, setCourses] = useState([])
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isRegister) return
    courseService
      .getAll()
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .catch(() => setCourses([]))
  }, [isRegister])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const validation = isRegister
      ? validateRegistration({ fullName, username, email, phone, password, confirmPassword, courseId })
      : validateLogin({ identifier, password })

    setErrors(validation.errors)
    if (!validation.isValid) {
      showToast(t('validation.required'), 'danger')
      return
    }

    setSubmitting(true)

    try {
      const loggedUser = isRegister
        ? await register({
            fullName: fullName.trim(),
            username: username.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            confirmPassword,
            courseId,
          })
        : await login({ identifier: identifier.trim(), password })

      showToast(`${t('dashboard.hello')}, ${loggedUser.fullName}!`, 'success')
      navigate(
        loggedUser.role === 'admin'
          ? '/admin'
          : loggedUser.role === 'teacher'
            ? '/profile'
            : '/dashboard'
      )
    } catch (err) {
      setError(err.message)
      showToast(err.message, 'danger')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="auth-split">
          <Reveal direction="right">
            <div className="auth-showcase" style={{ height: '100%' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.18)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <GraduationCap size={22} />
                  </span>
                  <strong style={{ fontSize: 20 }}>BilimHub</strong>
                </div>

                <span
                  className="badge"
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    color: '#fff',
                    marginBottom: 14,
                  }}
                >
                  <Sparkles size={13} />
                  {t('home.badge')}
                </span>

                <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, marginBottom: 14 }}>
                  {t('auth.showcaseTitle')}
                </h2>
                <p style={{ fontSize: 14.5, opacity: 0.9, marginBottom: 24 }}>
                  {t('auth.showcaseDesc')}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
                  <span className="course-info-item">
                    <CheckCircle2 size={16} />
                    {t('home.feature1Title')}
                  </span>
                  <span className="course-info-item">
                    <CheckCircle2 size={16} />
                    {t('home.feature2Title')}
                  </span>
                  <span className="course-info-item">
                    <CheckCircle2 size={16} />
                    {t('home.feature3Title')}
                  </span>
                </div>
              </div>

              <div
                style={{
                  marginTop: 28,
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.12)',
                  fontSize: 13.5,
                }}
              >
                “{t('auth.showcaseQuote')}”
                <div style={{ marginTop: 8, fontWeight: 700, fontSize: 12.5, opacity: 0.9 }}>
                  — Ali Valiyev, Frontend bitiruvchisi
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal direction="left" delay={80}>
            <div className="card" style={{ padding: 32 }}>
              <h1 className="section-title" style={{ fontSize: 25, marginBottom: 6 }}>
                {isRegister ? t('auth.signUpTitle') : t('auth.signInTitle')}
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 22 }}>
                {isRegister ? t('auth.signUpSub') : t('auth.signInSub')}
              </p>

              {error && <div className="alert alert-danger">{error}</div>}

              <form noValidate onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {isRegister ? (
                  <>
                    <div className="form-group">
                      <label className="form-label" htmlFor="fullName">
                        {t('auth.fullName')}
                      </label>
                      <div className="input-with-icon">
                        <User size={16} className="input-icon-left" />
                        <input
                          id="fullName"
                          type="text"
                          className="input"
                          required
                          value={fullName}
                          onChange={(event) => {
                            setFullName(event.target.value)
                            setErrors((prev) => ({ ...prev, fullName: undefined }))
                          }}
                          placeholder="Ali Valiyev"
                        />
                      </div>
                      <FieldError message={errors.fullName} t={t} />
                    </div>

                    <div className="grid-2" style={{ gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="username">
                          {t('auth.username')}
                        </label>
                        <input
                          id="username"
                          type="text"
                          className="input"
                          required
                          value={username}
                          onChange={(event) => {
                            setUsername(event.target.value)
                            setErrors((prev) => ({ ...prev, username: undefined }))
                          }}
                          placeholder="ali_dev"
                        />
                        <FieldError message={errors.username} t={t} />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="phone">
                          {t('auth.phone')}
                        </label>
                        <div className="input-with-icon">
                          <Phone size={15} className="input-icon-left" />
                          <input
                            id="phone"
                            type="tel"
                            className="input"
                            required
                            value={phone}
                            onChange={(event) => {
                              setPhone(event.target.value)
                              setErrors((prev) => ({ ...prev, phone: undefined }))
                            }}
                            placeholder="+998 90 123 45 67"
                          />
                        </div>
                        <FieldError message={errors.phone} t={t} />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="email">
                        {t('auth.email')}
                      </label>
                      <div className="input-with-icon">
                        <Mail size={16} className="input-icon-left" />
                        <input
                          id="email"
                          type="email"
                          className="input"
                          required
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value)
                            setErrors((prev) => ({ ...prev, email: undefined }))
                          }}
                          placeholder="ali@bilimhub.uz"
                        />
                      </div>
                      <FieldError message={errors.email} t={t} />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="registerCourse">
                        {t('auth.course')}
                      </label>
                      <select
                        id="registerCourse"
                        className="select"
                        value={courseId}
                        onChange={(event) => {
                          setCourseId(event.target.value)
                          setErrors((prev) => ({ ...prev, courseId: undefined }))
                        }}
                      >
                        <option value="">{t('auth.selectCourse')}</option>
                        {courses.map((course) => (
                          <option key={course.id} value={course.id}>
                            {course.title}
                          </option>
                        ))}
                      </select>
                      <FieldError message={errors.courseId} t={t} />
                    </div>
                  </>
                ) : (
                  <div className="form-group">
                    <label className="form-label" htmlFor="identifier">
                      {t('auth.usernameOrEmail')}
                    </label>
                    <div className="input-with-icon">
                      <User size={16} className="input-icon-left" />
                      <input
                        id="identifier"
                        type="text"
                        className="input"
                        required
                        value={identifier}
                        onChange={(event) => {
                          setIdentifier(event.target.value)
                          setErrors((prev) => ({ ...prev, identifier: undefined }))
                        }}
                        placeholder="ali_dev"
                      />
                    </div>
                    <FieldError message={errors.identifier} t={t} />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    {t('auth.password')}
                  </label>
                  <div className="input-with-icon">
                    <Lock size={16} className="input-icon-left" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingRight: 40 }}
                      required
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value)
                        setErrors((prev) => ({ ...prev, password: undefined }))
                      }}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      className="input-icon-right"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <FieldError message={errors.password} t={t} />
                </div>

                {isRegister && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="confirmPassword">
                      {t('auth.confirmPassword')}
                    </label>
                    <div className="input-with-icon">
                      <Lock size={16} className="input-icon-left" />
                      <input
                        id="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        className="input"
                        required
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value)
                          setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                        }}
                        placeholder="••••••••"
                      />
                    </div>
                    <FieldError message={errors.confirmPassword} t={t} />
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting
                    ? t('auth.loading')
                    : isRegister
                      ? t('auth.signUpBtn')
                      : t('auth.signInBtn')}
                </button>
              </form>

              {!isRegister && isMockMode() && (
                <div
                  style={{
                    marginTop: 20,
                    padding: 14,
                    background: 'var(--bg-muted)',
                    borderRadius: 12,
                    fontSize: 13,
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>{t('auth.demoAccounts')}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setIdentifier('ali_dev')
                        setPassword('123456')
                      }}
                    >
                      ali_dev (Student)
                    </button>
                  </div>
                </div>
              )}

              <p style={{ marginTop: 18, fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center' }}>
                {isRegister ? (
                  <>
                    {t('auth.hasAccount')}{' '}
                    <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                      {t('nav.signIn')}
                    </Link>
                  </>
                ) : (
                  <>
                    {t('auth.noAccount')}{' '}
                    <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                      {t('nav.signUp')}
                    </Link>
                  </>
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
