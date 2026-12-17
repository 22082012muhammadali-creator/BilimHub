import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Save } from 'lucide-react'
import { Reveal } from '../components/common/Motion'
import { FieldError } from '../components/forms/FieldError'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { studentApi } from '../services/student.service'
import { getInitials } from '../utils/formatters'
import { validateProfile } from '../utils/validation'

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()

  const [form, setForm] = useState({ fullName: '', phone: '', email: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    studentApi
      .getProfile()
      .then((profile) => {
        if (!active || !profile) return
        setForm({
          fullName: profile.fullName || '',
          phone: profile.phone || '',
          email: profile.email || '',
        })
      })
      .catch((err) => showToast(err.message, 'danger'))
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validation = validateProfile(form)
    setErrors(validation.errors)

    if (!validation.isValid) {
      showToast(t('validation.required'), 'danger')
      return
    }

    setSaving(true)
    try {
      await updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      })
      showToast(t('profile.saved'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 860 }}>
        <Reveal>
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className="teacher-avatar" style={{ width: 58, height: 58, fontSize: 20 }}>
                {getInitials(user?.fullName)}
              </div>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: 6 }}>
                  {user?.role}
                </span>
                <h1 className="section-title" style={{ fontSize: 27 }}>
                  {t('profile.title')}
                </h1>
                <p className="section-subtitle" style={{ marginTop: 4 }}>
                  {t('profile.subtitle')}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="grid-2" style={{ gap: 14, marginBottom: 20 }}>
              <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                <div className="course-info-item" style={{ marginBottom: 4 }}>
                  {t('profile.role')}
                </div>
                <strong>{user?.role}</strong>
              </div>
              <div style={{ padding: 14, background: 'var(--bg-muted)', borderRadius: 12 }}>
                <div className="course-info-item" style={{ marginBottom: 4 }}>
                  {t('profile.memberSince')}
                </div>
                <strong>{user?.createdAt || '-'}</strong>
              </div>
            </div>

            {loading ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{t('auth.loading')}</p>
            ) : (
              <form noValidate onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="profileFullName">
                    {t('auth.fullName')}
                  </label>
                  <input
                    id="profileFullName"
                    className="input"
                    type="text"
                    value={form.fullName}
                    onChange={(event) => updateField('fullName', event.target.value)}
                  />
                  <FieldError message={errors.fullName} t={t} />
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="profilePhone">
                      {t('auth.phone')}
                    </label>
                    <input
                      id="profilePhone"
                      className="input"
                      type="tel"
                      value={form.phone}
                      onChange={(event) => updateField('phone', event.target.value)}
                    />
                    <FieldError message={errors.phone} t={t} />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="profileEmail">
                      {t('profile.email')}
                    </label>
                    <input
                      id="profileEmail"
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                    />
                    <FieldError message={errors.email} t={t} />
                  </div>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Save size={15} />
                    {saving ? t('auth.loading') : t('dashboard.saveProfile')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
