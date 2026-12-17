import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Code2,
  Compass,
  Layers,
  PhoneCall,
  Rocket,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { CourseCard } from '../components/common/CourseCard'
import { AnimatedCounter, Reveal, SkeletonCard } from '../components/common/Motion'
import { TeacherCard } from '../components/common/TeacherCard'
import { useToast } from '../context/ToastContext'
import { courseService } from '../services/courseService'
import { platformService } from '../services/platformService'
import { teacherService } from '../services/teacherService'

const TECH_TAGS = [
  'React 19',
  'Node.js & Express',
  'Figma Pro',
  'IELTS 7.0+',
  'TypeScript',
  'PostgreSQL & SQLite',
  'Python & AI',
  'UI/UX Systems',
  'Docker & Git',
]

export function HomePage() {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [stats, setStats] = useState({
    graduates: 0,
    activeCourses: 0,
    employmentRate: null,
    rating: 0,
  })
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState(0)
  const [consultName, setConsultName] = useState('')
  const [consultPhone, setConsultPhone] = useState('')
  const [consultLoading, setConsultLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      courseService.getAll().catch((err) => {
        showToast(err.message, 'danger')
        return []
      }),
      teacherService.getAll().catch((err) => {
        showToast(err.message, 'danger')
        return []
      }),
      platformService.getStats().catch((err) => {
        showToast(err.message, 'danger')
        return null
      }),
    ])
      .then(([coursesData, teachersData, statsData]) => {
        setCourses(Array.isArray(coursesData) ? coursesData.slice(0, 3) : [])
        setTeachers(Array.isArray(teachersData) ? teachersData.slice(0, 3) : [])
        if (statsData) {
          setStats(statsData)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const features = [
    {
      icon: Layers,
      title: t('home.feature1Title'),
      description: t('home.feature1Desc'),
    },
    {
      icon: ClipboardCheck,
      title: t('home.feature2Title'),
      description: t('home.feature2Desc'),
    },
    {
      icon: CheckCircle2,
      title: t('home.feature3Title'),
      description: t('home.feature3Desc'),
    },
  ]

  const roadmap = [
    { step: '01', icon: Compass, title: t('home.step1Title'), desc: t('home.step1Desc') },
    { step: '02', icon: Code2, title: t('home.step2Title'), desc: t('home.step2Desc') },
    { step: '03', icon: Rocket, title: t('home.step3Title'), desc: t('home.step3Desc') },
    { step: '04', icon: Award, title: t('home.step4Title'), desc: t('home.step4Desc') },
  ]

  const faqs = [
    { q: t('home.faq1Q'), a: t('home.faq1A') },
    { q: t('home.faq2Q'), a: t('home.faq2A') },
    { q: t('home.faq3Q'), a: t('home.faq3A') },
  ]

  async function handleConsultationSubmit(event) {
    event.preventDefault()
    if (!consultName.trim() || !consultPhone.trim()) {
      showToast(t('home.consultError'), 'danger')
      return
    }
    setConsultLoading(true)
    try {
      await platformService.createConsultation({
        fullName: consultName.trim(),
        phone: consultPhone.trim(),
        topic: 'Bepul konsultatsiya',
      })
      setConsultName('')
      setConsultPhone('')
      showToast(t('home.consultSuccess'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setConsultLoading(false)
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />

        <div className="container hero-grid">
          <Reveal direction="up">
            <span className="badge badge-primary">
              <span className="live-dot" />
              <Sparkles size={14} />
              {t('home.badge')}
            </span>

            <h1 className="hero-title">
              {t('home.titlePrefix')}{' '}
              <span className="gradient-text">{t('home.titleHighlight')}</span>
            </h1>

            <p className="hero-text">{t('home.subtitle')}</p>

            <div className="hero-actions">
              <Link to="/courses" className="btn btn-primary btn-lg">
                {t('home.viewCourses')}
                <ArrowRight size={17} />
              </Link>
              <Link to="/quizzes" className="btn btn-secondary btn-lg">
                {t('home.takeQuiz')}
              </Link>
            </div>

            <div className="hero-trust-row">
              <div className="avatar-stack" aria-hidden="true">
                <span style={{ background: '#4f46e5' }}>AV</span>
                <span style={{ background: '#059669' }}>MK</span>
                <span style={{ background: '#7c3aed' }}>JA</span>
                <span style={{ background: '#0284c7' }}>DR</span>
              </div>
              <span style={{ fontSize: 13.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {stats.graduates.toLocaleString('uz-UZ')}+
                </strong>{' '}
                {t('home.trustedBy')}
              </span>
            </div>
          </Reveal>

          <Reveal direction="left" delay={120}>
            <div className="hero-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                  gap: 10,
                }}
              >
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>{t('home.statsTitle')}</h2>
                <span className="badge badge-success">
                  <TrendingUp size={13} />
                  Live
                </span>
              </div>

              <div className="grid-2" style={{ gap: 14 }}>
                <div className="hero-stat-box">
                  <div className="stat-value">
                    <AnimatedCounter end={stats.graduates} suffix="+" />
                  </div>
                  <div className="stat-label">{t('home.graduates')}</div>
                </div>
                <div className="hero-stat-box">
                  <div className="stat-value">
                    <AnimatedCounter end={stats.activeCourses} suffix="+" />
                  </div>
                  <div className="stat-label">{t('home.activeCourses')}</div>
                </div>
                <div className="hero-stat-box">
                  <div className="stat-value">
                    {stats.employmentRate == null ? (
                      '—'
                    ) : (
                      <AnimatedCounter end={stats.employmentRate} suffix="%" />
                    )}
                  </div>
                  <div className="stat-label">{t('home.employment')}</div>
                </div>
                <div className="hero-stat-box">
                  <div className="stat-value">
                    <AnimatedCounter end={stats.rating} decimals={1} suffix="/5" />
                  </div>
                  <div className="stat-label">{t('home.rating')}</div>
                </div>
              </div>

              <div
                style={{
                  marginTop: 16,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--bg-accent-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: 13,
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                  {t('home.cohortNote')}
                </span>
                <Link
                  to="/courses"
                  style={{ fontWeight: 700, color: 'var(--primary)', whiteSpace: 'nowrap' }}
                >
                  {t('courses.details')} →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="marquee-strip" aria-label="Technologies">
        <div className="marquee-track">
          {[...TECH_TAGS, ...TECH_TAGS].map((tag, idx) => (
            <span key={`${tag}-${idx}`} className="marquee-item">
              <Sparkles size={13} color="var(--primary)" />
              {tag}
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">BilimHub</span>
                <h2 className="section-title">{t('home.whyTitle')}</h2>
                <p className="section-subtitle">{t('home.whySubtitle')}</p>
              </div>
            </div>
          </Reveal>

          <div className="grid-3">
            {features.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.title} delay={idx * 90}>
                  <div className="card card-hover" style={{ height: '100%' }}>
                    <div
                      className="brand-icon"
                      style={{
                        marginBottom: 16,
                        background: 'var(--bg-accent-soft)',
                        color: 'var(--primary)',
                        boxShadow: 'none',
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{item.description}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">{t('nav.courses')}</span>
                <h2 className="section-title">{t('home.popularCourses')}</h2>
                <p className="section-subtitle">{t('home.popularCoursesSub')}</p>
              </div>
              <Link to="/courses" className="btn btn-secondary">
                {t('home.allCourses')}
                <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="grid-3">
              {courses.map((course, idx) => (
                <Reveal key={course.id} delay={idx * 100}>
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">{t('home.roadmapEyebrow')}</span>
                <h2 className="section-title">{t('home.roadmapTitle')}</h2>
                <p className="section-subtitle">{t('home.roadmapSubtitle')}</p>
              </div>
            </div>
          </Reveal>

          <div className="roadmap-grid">
            {roadmap.map((item, idx) => {
              const Icon = item.icon
              return (
                <Reveal key={item.step} delay={idx * 90}>
                  <div className="card card-hover" style={{ height: '100%' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 14,
                      }}
                    >
                      <div className="roadmap-step-num" style={{ marginBottom: 0 }}>
                        {item.step}
                      </div>
                      <Icon size={18} color="var(--text-muted)" />
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                    <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{item.desc}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <span className="section-eyebrow">{t('nav.teachers')}</span>
                <h2 className="section-title">{t('home.ourMentors')}</h2>
                <p className="section-subtitle">{t('home.ourMentorsSub')}</p>
              </div>
              <Link to="/teachers" className="btn btn-secondary">
                {t('home.allMentors')}
                <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>

          {loading ? (
            <div className="grid-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="grid-3">
              {teachers.map((teacher, idx) => (
                <Reveal key={teacher.id} delay={idx * 100}>
                  <TeacherCard teacher={teacher} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start', gap: 32 }}>
            <Reveal>
              <div>
                <span className="section-eyebrow">FAQ</span>
                <h2 className="section-title" style={{ marginBottom: 18 }}>
                  {t('home.faqTitle')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {faqs.map((item, idx) => {
                    const isOpen = openFaq === idx
                    return (
                      <div key={item.q} className={isOpen ? 'accordion-item open' : 'accordion-item'}>
                        <button
                          type="button"
                          className="accordion-trigger"
                          onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                        >
                          <span>{item.q}</span>
                          <ChevronDown size={18} className="accordion-chevron" />
                        </button>
                        {isOpen && <div className="accordion-body">{item.a}</div>}
                      </div>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="cta-banner" style={{ gridTemplateColumns: '1fr', padding: 32 }}>
                <div>
                  <span
                    className="badge"
                    style={{
                      background: 'rgba(255,255,255,0.16)',
                      color: '#fff',
                      marginBottom: 12,
                    }}
                  >
                    <PhoneCall size={13} />
                    {t('home.consultBadge')}
                  </span>
                  <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
                    {t('home.consultTitle')}
                  </h2>
                  <p style={{ fontSize: 14, opacity: 0.9, marginBottom: 20 }}>
                    {t('home.consultDesc')}
                  </p>

                  <form
                    onSubmit={handleConsultationSubmit}
                    style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                  >
                    <input
                      type="text"
                      className="input"
                      placeholder={t('courses.fullName')}
                      value={consultName}
                      onChange={(e) => setConsultName(e.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.14)',
                        borderColor: 'rgba(255,255,255,0.28)',
                        color: '#fff',
                      }}
                    />
                    <input
                      type="tel"
                      className="input"
                      placeholder="+998 90 123 45 67"
                      value={consultPhone}
                      onChange={(e) => setConsultPhone(e.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.14)',
                        borderColor: 'rgba(255,255,255,0.28)',
                        color: '#fff',
                      }}
                    />
                    <button
                      type="submit"
                      className="btn btn-lg"
                      disabled={consultLoading}
                      style={{ background: '#ffffff', color: '#312e81', fontWeight: 700 }}
                    >
                      {consultLoading ? t('courses.submitting') : t('home.consultBtn')}
                      <ArrowRight size={16} />
                    </button>
                  </form>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
