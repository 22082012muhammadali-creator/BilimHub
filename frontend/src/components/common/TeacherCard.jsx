import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Star, Users } from 'lucide-react'
import { getInitials } from '../../utils/formatters'

export function TeacherCard({ teacher }) {
  const { t } = useTranslation()
  const skills = Array.isArray(teacher.skills) ? teacher.skills : []

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="teacher-avatar">{getInitials(teacher.fullName)}</div>
          <div>
            <Link
              to={`/teachers/${teacher.id}`}
              style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                {teacher.fullName} <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
              </h3>
            </Link>
            <span className="badge badge-primary" style={{ marginTop: 4 }}>
              {teacher.specialization || teacher.specialty}
            </span>
          </div>
        </div>
        <span className="course-info-item" style={{ color: '#f59e0b', fontWeight: 700, fontSize: 13 }}>
          <Star size={14} fill="#f59e0b" />
          {teacher.rating ?? 0}
        </span>
      </div>

      <p style={{ fontSize: 14, color: 'var(--text-secondary)', flex: 1 }}>{teacher.bio}</p>

      {skills.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {skills.slice(0, 4).map((skill) => (
            <span key={skill} className="badge badge-muted" style={{ fontSize: 11.5 }}>
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="course-info-row" style={{ paddingTop: 14, borderTop: '1px solid var(--border-color)' }}>
        <span className="course-info-item">
          <Award size={14} color="var(--primary)" />
          {t('teachers.experience')}: <strong>{teacher.experience}</strong>
        </span>
        <span className="course-info-item">
          <Users size={14} color="var(--success)" />
          <strong>{teacher.studentsCount}+</strong> {t('teachers.graduates')}
        </span>
      </div>
    </article>
  )
}
