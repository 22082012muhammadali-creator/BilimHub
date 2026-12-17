import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Clock, GraduationCap, MapPin, Phone } from 'lucide-react'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">
              <span className="brand-icon">
                <GraduationCap size={18} />
              </span>
              <span>BilimHub</span>
            </Link>
            <p className="section-subtitle" style={{ fontSize: 14, marginTop: 12 }}>
              {t('footer.desc')}
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{t('footer.linksTitle')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
              <Link to="/courses">{t('nav.courses')}</Link>
              <Link to="/teachers">{t('nav.teachers')}</Link>
              <Link to="/quizzes">{t('nav.quizzes')}</Link>
              <Link to="/dashboard">{t('nav.cabinet')}</Link>
              <Link to="/my-courses">{t('nav.myCourses')}</Link>
              <Link to="/profile">{t('nav.profile')}</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{t('footer.contactTitle')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
              <span className="course-info-item">
                <MapPin size={15} color="var(--primary)" />
                {t('footer.address')}
              </span>
              <span className="course-info-item">
                <Phone size={15} color="var(--primary)" />
                +998 (71) 200-45-67
              </span>
              <span className="course-info-item">
                <Clock size={15} color="var(--primary)" />
                {t('footer.hours')}
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BilimHub Education Platform</span>
          <span>{t('footer.rights')}</span>
        </div>
      </div>
    </footer>
  )
}
