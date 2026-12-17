import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Reveal, SkeletonCard } from '../components/common/Motion'
import { EmptyState } from '../components/common/EmptyState'
import { TeacherCard } from '../components/common/TeacherCard'
import { teacherService } from '../services/teacherService'

export function TeachersPage() {
  const { t } = useTranslation()
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    teacherService
      .getAll()
      .then((data) => setTeachers(Array.isArray(data) ? data : []))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const specialties = useMemo(() => {
    return ['ALL', ...new Set(teachers.map((item) => item.specialty))]
  }, [teachers])

  const visibleTeachers = useMemo(() => {
    if (filter === 'ALL') return teachers
    return teachers.filter((item) => item.specialty === filter)
  }, [teachers, filter])

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t('nav.teachers')}</span>
              <h1 className="section-title">{t('teachers.title')}</h1>
              <p className="section-subtitle">{t('teachers.subtitle')}</p>
            </div>
          </div>
        </Reveal>

        {!loading && (
          <div className="filter-pills">
            {specialties.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'pill-btn active' : 'pill-btn'}
                onClick={() => setFilter(item)}
              >
                {item === 'ALL' ? t('courses.all') : item}
              </button>
            ))}
          </div>
        )}

        {loadError ? (
          <div className="alert alert-danger">{loadError}</div>
        ) : loading ? (
          <div className="grid-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : visibleTeachers.length === 0 ? (
          <EmptyState title={t('teachers.title')} description={t('teachers.subtitle')} />
        ) : (
          <div className="grid-3">
            {visibleTeachers.map((teacher, idx) => (
              <Reveal key={teacher.id} delay={(idx % 3) * 80}>
                <TeacherCard teacher={teacher} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
