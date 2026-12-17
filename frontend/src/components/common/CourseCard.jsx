import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, Code2, Globe2, Palette, Star, Users } from 'lucide-react'
import { formatPrice, getInitials } from '../../utils/formatters'

function getCategoryMeta(category) {
  if (category === 'Dizayn') {
    return { bannerClass: 'course-banner-design', Icon: Palette }
  }
  if (category === 'Tillar') {
    return { bannerClass: 'course-banner-lang', Icon: Globe2 }
  }
  return { bannerClass: 'course-banner-code', Icon: Code2 }
}

export function CourseCard({ course }) {
  const { t } = useTranslation()
  const { bannerClass, Icon } = getCategoryMeta(course.category)

  return (
    <article className="card card-hover course-card">
      <div className={`course-banner ${bannerClass}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: 'var(--bg-surface)',
              color: 'var(--primary)',
              display: 'grid',
              placeItems: 'center',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <Icon size={16} />
          </span>
          <span className="badge badge-primary">{course.category}</span>
        </div>
        <span className="badge badge-muted">{course.level}</span>
      </div>

      <div className="course-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span
            className="course-info-item"
            style={{ color: '#f59e0b', fontWeight: 700, fontSize: 13 }}
          >
            <Star size={14} fill="#f59e0b" />
            {course.rating ?? 0}
          </span>
          {course.studentsCount > 0 && (
            <span className="course-info-item" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              <Users size={13} />
              {course.studentsCount} {t('courses.students')}
            </span>
          )}
        </div>

        <h3 className="course-title">{course.title}</h3>
        <p className="course-desc">{course.description}</p>

        <div className="course-info-row">
          <span className="course-info-item">
            <Clock size={14} />
            {course.duration}
          </span>
          <span className="course-info-item">
            <BookOpen size={14} />
            {course.lessonsCount} {t('courses.lessons')}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'var(--bg-accent-soft)',
              color: 'var(--primary)',
              display: 'grid',
              placeItems: 'center',
              fontSize: 10,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {getInitials(course.teacherName)}
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
            {course.teacherName}
          </span>
        </div>

        <div className="course-footer">
          <div>
            <div className="price-tag">{formatPrice(course.price)}</div>
            <div className="price-unit">{t('courses.perMonth')}</div>
          </div>
          <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm">
            {t('courses.details')}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}
