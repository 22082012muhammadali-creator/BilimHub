import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, X } from 'lucide-react'
import { CourseCard } from '../components/common/CourseCard'
import { EmptyState } from '../components/common/EmptyState'
import { Reveal, SkeletonCard } from '../components/common/Motion'
import { courseService } from '../services/courseService'

export function CoursesPage() {
  const { t } = useTranslation()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ALL')
  const [level, setLevel] = useState('ALL')
  const [sortBy, setSortBy] = useState('featured')

  useEffect(() => {
    courseService
      .getAll()
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const categories = useMemo(() => {
    return ['ALL', ...new Set(courses.map((item) => item.category))]
  }, [courses])

  const levels = useMemo(() => {
    return ['ALL', ...new Set(courses.map((item) => item.level))]
  }, [courses])

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = courses.filter((course) => {
      const matchesSearch =
        !query ||
        [course.title, course.description, course.teacherName]
          .some((value) => String(value || '').toLowerCase().includes(query))
      const matchesCategory = category === 'ALL' || course.category === category
      const matchesLevel = level === 'ALL' || course.level === level
      return matchesSearch && matchesCategory && matchesLevel
    })

    if (sortBy === 'priceAsc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'priceDesc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'popular') {
      return [...list].sort((a, b) => (b.studentsCount || 0) - (a.studentsCount || 0))
    }
    return list
  }, [courses, search, category, level, sortBy])

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t('nav.courses')}</span>
              <h1 className="section-title">{t('courses.title')}</h1>
              <p className="section-subtitle">{t('courses.subtitle')}</p>
            </div>
            {!loading && (
              <span className="badge badge-primary">
                {filteredCourses.length} {t('courses.foundCount')}
              </span>
            )}
          </div>
        </Reveal>

        <div className="filter-pills">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setCategory(item)}
            >
              {item === 'ALL' ? t('courses.all') : item}
            </button>
          ))}
        </div>

        <div className="filter-bar">
          <div className="input-with-icon">
            <Search size={16} className="input-icon-left" />
            <input
              type="text"
              className="input"
              placeholder={t('courses.searchPlaceholder')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="select"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            {levels.map((item) => (
              <option key={item} value={item}>
                {t('courses.levelLabel')}: {item === 'ALL' ? t('courses.all') : item}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="featured">{t('courses.sortRecommended')}</option>
            <option value="popular">{t('courses.sortPopular')}</option>
            <option value="priceAsc">{t('courses.sortPriceAsc')}</option>
            <option value="priceDesc">{t('courses.sortPriceDesc')}</option>
          </select>
        </div>

        {loadError ? (
          <div className="alert alert-danger">{loadError}</div>
        ) : loading ? (
          <div className="grid-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title={t('courses.emptyTitle')}
            description={t('courses.emptyDesc')}
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('')
                  setCategory('ALL')
                  setLevel('ALL')
                  setSortBy('featured')
                }}
              >
                {t('courses.clearFilters')}
              </button>
            }
          />
        ) : (
          <div className="grid-3">
            {filteredCourses.map((course, idx) => (
              <Reveal key={course.id} delay={(idx % 3) * 80}>
                <CourseCard course={course} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
