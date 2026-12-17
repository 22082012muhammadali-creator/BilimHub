import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Award, BookOpen, Star, Users } from 'lucide-react'
import { CourseCard } from '../components/common/CourseCard'
import { EmptyState } from '../components/common/EmptyState'
import { Reveal, SkeletonCard } from '../components/common/Motion'
import { teacherApi } from '../services/teacher.service'
import { getInitials } from '../utils/formatters'

export function TeacherDetailsPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const [teacher, setTeacher] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([teacherApi.getById(id), teacherApi.getCourses(id)])
      .then(([teacherData, coursesData]) => {
        setTeacher(teacherData)
        setCourses(coursesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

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

  if (error || !teacher) {
    return (
      <section className="section">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
          <Link to="/teachers" className="btn btn-secondary">
            <ArrowLeft size={16} />
            {t('teachers.backToTeachers')}
          </Link>
        </div>
      </section>
    )
  }

  const skills = Array.isArray(teacher.skills) ? teacher.skills : []

  return (
    <section className="section">
      <div className="container">
        <Link to="/teachers" className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={15} />
          {t('teachers.backToTeachers')}
        </Link>

        <Reveal>
          <div className="card" style={{ marginBottom: 28 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 18,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div className="teacher-avatar" style={{ width: 68, height: 68, fontSize: 22 }}>
                  {getInitials(teacher.fullName)}
                </div>
                <div>
                  <h1 className="section-title" style={{ fontSize: 27, marginBottom: 6 }}>
                    {teacher.fullName}
                  </h1>
                  <span className="badge badge-primary">
                    {teacher.specialization || teacher.specialty}
                  </span>
                </div>
              </div>
              <span
                className="course-info-item"
                style={{ color: '#f59e0b', fontWeight: 700, fontSize: 14 }}
              >
                <Star size={16} fill="#f59e0b" />
                {teacher.rating ?? 0}
              </span>
            </div>

            <h2 style={{ fontSize: 17, fontWeight: 800, marginTop: 24, marginBottom: 8 }}>
              {t('teachers.about')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>{teacher.bio}</p>

            {skills.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
                {skills.map((skill) => (
                  <span key={skill} className="badge badge-muted" style={{ fontSize: 11.5 }}>
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <div className="course-info-row" style={{ paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
              <span className="course-info-item">
                <Award size={15} color="var(--primary)" />
                {t('teachers.experience')}: <strong>{teacher.experience}</strong>
              </span>
              <span className="course-info-item">
                <Users size={15} color="var(--success)" />
                <strong>{teacher.studentsCount || 0}+</strong> {t('teachers.graduates')}
              </span>
              <span className="course-info-item">
                <BookOpen size={15} color="var(--primary)" />
                <strong>{courses.length}</strong> {t('courses.title').toLowerCase()}
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
            {t('teachers.courses')}
          </h2>
          {courses.length === 0 ? (
            <EmptyState title={t('teachers.courses')} description={t('teachers.noCourses')} />
          ) : (
            <div className="grid-3">
              {courses.map((course, index) => (
                <Reveal key={course.id} delay={(index % 3) * 80}>
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
