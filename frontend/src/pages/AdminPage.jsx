import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Award,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Layers,
  PhoneCall,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { ConfirmModal } from '../components/common/ConfirmModal'
import { AnimatedCounter, Reveal, SkeletonCard } from '../components/common/Motion'
import { useAuth } from '../context/AuthContext'
import { adminApi } from '../services/admin.service'
import { useToast } from '../context/ToastContext'
import { courseService } from '../services/courseService'
import { enrollmentService } from '../services/enrollmentService'
import { platformService } from '../services/platformService'
import { quizService } from '../services/quizService'
import { teacherService } from '../services/teacherService'
import { userService } from '../services/userService'
import { formatPrice, getStatusBadgeClass } from '../utils/formatters'

const INITIAL_COURSE_FORM = {
  title: '',
  category: 'Dasturlash',
  level: 'Boshlang‘ich',
  duration: '3 oy',
  lessonsCount: 36,
  price: 750000,
  schedule: 'Dushanba, Chorshanba, Juma • 18:30',
  teacherName: '',
  description: '',
}

const INITIAL_TEACHER_FORM = {
  fullName: '',
  specialty: '',
  experience: '',
  bio: '',
}

const INITIAL_CATEGORY_FORM = {
  name: '',
  description: '',
}

export function AdminPage() {
  const { user: currentUser } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()

  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [teachers, setTeachers] = useState([])
  const [categories, setCategories] = useState([])
  const [quizResults, setQuizResults] = useState([])
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [courseForm, setCourseForm] = useState(INITIAL_COURSE_FORM)
  const [teacherForm, setTeacherForm] = useState(INITIAL_TEACHER_FORM)
  const [categoryForm, setCategoryForm] = useState(INITIAL_CATEGORY_FORM)
  const [confirmState, setConfirmState] = useState({ open: false, type: '', id: null, label: '' })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    Promise.all([
      userService.getAll(),
      courseService.getAll(),
      enrollmentService.getAll(),
      teacherService.getAll(),
      quizService.getAllResults(),
      platformService.getConsultations(),
      adminApi.getCategories(),
    ])
      .then(
        ([
          usersData,
          coursesData,
          enrollmentsData,
          teachersData,
          resultsData,
          consultationsData,
          categoriesData,
        ]) => {
          setUsers(Array.isArray(usersData) ? usersData : [])
          setCourses(Array.isArray(coursesData) ? coursesData : [])
          setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : [])
          setTeachers(Array.isArray(teachersData) ? teachersData : [])
          setQuizResults(Array.isArray(resultsData) ? resultsData : [])
          setConsultations(Array.isArray(consultationsData) ? consultationsData : [])
          setCategories(Array.isArray(categoriesData) ? categoriesData : [])
          if (teachersData.length > 0) {
            setCourseForm((prev) => ({ ...prev, teacherName: teachersData[0].fullName }))
          }
        }
      )
      .catch((err) => showToast(err.message, 'danger'))
      .finally(() => setLoading(false))
  }, [])

  const studentsCount = users.filter((item) => item.role === 'student').length

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    )
  }, [users, searchTerm])

  const filteredEnrollments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return enrollments
    return enrollments.filter(
      (e) =>
        e.studentName.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q) ||
        e.studentPhone.toLowerCase().includes(q)
    )
  }, [enrollments, searchTerm])

  function askDelete(type, id, label) {
    setConfirmState({ open: true, type, id, label })
  }

  async function handleConfirmedDelete() {
    const { type, id } = confirmState
    setDeleting(true)
    try {
      if (type === 'user') {
        await userService.remove(id)
        setUsers((prev) => prev.filter((item) => item.id !== id))
        showToast(t('admin.userDeleted'), 'success')
      } else if (type === 'course') {
        await courseService.remove(id)
        setCourses((prev) => prev.filter((item) => item.id !== id))
        showToast(t('admin.courseDeleted'), 'success')
      } else if (type === 'teacher') {
        await teacherService.remove(id)
        setTeachers((prev) => prev.filter((item) => item.id !== id))
        showToast(t('admin.teacherDeleted'), 'success')
      } else if (type === 'category') {
        await adminApi.removeCategory(id)
        setCategories((prev) => prev.filter((item) => item.id !== id))
        showToast(t('admin.categoryDeleted'), 'success')
      }
      setConfirmState({ open: false, type: '', id: null, label: '' })
    } catch (err) {
      showToast(err.message, 'danger')
    } finally {
      setDeleting(false)
    }
  }

  async function handleCreateCourse(event) {
    event.preventDefault()
    try {
      const created = await courseService.create({
        ...courseForm,
        modules: ['Kirish va asoslar', 'Amaliy mashg‘ulotlar', 'Yakuniy loyiha'],
      })
      setCourses((prev) => [created, ...prev])
      setCourseForm((prev) => ({
        ...INITIAL_COURSE_FORM,
        teacherName: prev.teacherName,
      }))
      showToast(t('admin.courseAdded'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    }
  }

  async function handleCreateCategory(event) {
    event.preventDefault()
    if (!categoryForm.name.trim()) {
      showToast(t('validation.required'), 'danger')
      return
    }
    try {
      const created = await adminApi.createCategory(categoryForm)
      setCategories((prev) => [created, ...prev])
      setCategoryForm(INITIAL_CATEGORY_FORM)
      showToast(t('admin.categoryAdded'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    }
  }

  async function handleStatusChange(id, status) {
    try {
      const updated = await enrollmentService.updateStatus(id, status)
      setEnrollments((prev) => prev.map((item) => (item.id === id ? updated : item)))
      showToast(t('admin.statusUpdated'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    }
  }

  async function handleCreateTeacher(event) {
    event.preventDefault()
    try {
      const created = await teacherService.create(teacherForm)
      setTeachers((prev) => [created, ...prev])
      setTeacherForm(INITIAL_TEACHER_FORM)
      showToast(t('admin.teacherAdded'), 'success')
    } catch (err) {
      showToast(err.message, 'danger')
    }
  }

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Admin</span>
              <h1 className="section-title">{t('admin.title')}</h1>
              <p className="section-subtitle">{t('admin.subtitle')}</p>
            </div>
            <span className="badge badge-primary">@{currentUser?.username}</span>
          </div>
        </Reveal>

        <div className="grid-3" style={{ marginBottom: 28 }}>
          <Reveal delay={0}>
            <div className="card card-hover">
              <Users size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={users.length} />
              </div>
              <div className="stat-label">
                {t('admin.totalUsers')} ({studentsCount} {t('admin.studentsCount').toLowerCase()})
              </div>
            </div>
          </Reveal>
          <Reveal delay={60}>
            <div className="card card-hover">
              <BookOpen size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={courses.length} />
              </div>
              <div className="stat-label">{t('admin.totalCourses')}</div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="card card-hover">
              <ClipboardList size={18} color="var(--success)" style={{ marginBottom: 8 }} />
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                <AnimatedCounter end={enrollments.length} />
              </div>
              <div className="stat-label">{t('admin.totalEnrollments')}</div>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="card card-hover">
              <GraduationCap size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={teachers.length} />
              </div>
              <div className="stat-label">{t('admin.totalTeachers')}</div>
            </div>
          </Reveal>
          <Reveal delay={210}>
            <div className="card card-hover">
              <Layers size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={categories.length} />
              </div>
              <div className="stat-label">{t('admin.totalCategories')}</div>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <div className="card card-hover">
              <Award size={18} color="var(--warning)" style={{ marginBottom: 8 }} />
              <div className="stat-value" style={{ color: 'var(--warning)' }}>
                <AnimatedCounter end={quizResults.length} />
              </div>
              <div className="stat-label">{t('admin.totalQuizResults')}</div>
            </div>
          </Reveal>
          <Reveal delay={300}>
            <div className="card card-hover">
              <PhoneCall size={18} color="var(--primary)" style={{ marginBottom: 8 }} />
              <div className="stat-value">
                <AnimatedCounter end={consultations.length} />
              </div>
              <div className="stat-label">{t('admin.tabConsultations')}</div>
            </div>
          </Reveal>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 22,
          }}
        >
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={activeTab === 'users' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('users')}
            >
              {t('admin.tabUsers')} ({users.length})
            </button>
            <button
              type="button"
              className={activeTab === 'courses' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('courses')}
            >
              {t('admin.tabCourses')} ({courses.length})
            </button>
            <button
              type="button"
              className={activeTab === 'enrollments' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('enrollments')}
            >
              {t('admin.tabEnrollments')} ({enrollments.length})
            </button>
            <button
              type="button"
              className={activeTab === 'teachers' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('teachers')}
            >
              {t('admin.tabTeachers')} ({teachers.length})
            </button>
            <button
              type="button"
              className={activeTab === 'categories' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('categories')}
            >
              {t('admin.tabCategories')} ({categories.length})
            </button>
            <button
              type="button"
              className={activeTab === 'results' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('results')}
            >
              {t('admin.tabResults')} ({quizResults.length})
            </button>
            <button
              type="button"
              className={activeTab === 'consultations' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setActiveTab('consultations')}
            >
              {t('admin.tabConsultations')} ({consultations.length})
            </button>
          </div>

          {(activeTab === 'users' || activeTab === 'enrollments') && (
            <div className="input-with-icon" style={{ minWidth: 240 }}>
              <Search size={15} className="input-icon-left" />
              <input
                type="text"
                className="input"
                placeholder={t('admin.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <>
            {activeTab === 'users' && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('auth.fullName')}</th>
                      <th>{t('auth.username')}</th>
                      <th>{t('auth.email')}</th>
                      <th>{t('auth.phone')}</th>
                      <th>{t('admin.role')}</th>
                      <th>{t('dashboard.date')}</th>
                      <th>{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>{item.fullName}</td>
                        <td>@{item.username}</td>
                        <td>{item.email}</td>
                        <td>{item.phone}</td>
                        <td>
                          <span
                            className={
                              item.role === 'admin' ? 'badge badge-primary' : 'badge badge-success'
                            }
                          >
                            {item.role}
                          </span>
                        </td>
                        <td>{item.createdAt || '-'}</td>
                        <td>
                          {item.role !== 'admin' && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => askDelete('user', item.id, item.fullName)}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'courses' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <form
                  onSubmit={handleCreateCourse}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <h2 style={{ fontSize: 18, fontWeight: 800 }}>{t('admin.addCourse')}</h2>

                  <div className="form-group">
                    <label className="form-label">{t('dashboard.course')}</label>
                    <input
                      className="input"
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      placeholder="Python Backend"
                    />
                  </div>

                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">{t('courses.categoryLabel')}</label>
                      <select
                        className="select"
                        value={courseForm.category}
                        onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                      >
                        <option value="Dasturlash">Dasturlash</option>
                        <option value="Dizayn">Dizayn</option>
                        <option value="Tillar">Tillar</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t('courses.levelLabel')}</label>
                      <select
                        className="select"
                        value={courseForm.level}
                        onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                      >
                        <option value="Boshlang‘ich">Boshlang‘ich</option>
                        <option value="O‘rta">O‘rta</option>
                        <option value="Yuqori">Yuqori</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">{t('courses.duration')}</label>
                      <input
                        className="input"
                        required
                        value={courseForm.duration}
                        onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('courses.priceLabel')}</label>
                      <input
                        type="number"
                        className="input"
                        required
                        value={courseForm.price}
                        onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('courses.mentor')}</label>
                    <input
                      className="input"
                      required
                      value={courseForm.teacherName}
                      onChange={(e) => setCourseForm({ ...courseForm, teacherName: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('courses.details')}</label>
                    <textarea
                      className="textarea"
                      required
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    <Plus size={16} />
                    {t('admin.addCourse')}
                  </button>
                </form>

                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('dashboard.course')}</th>
                        <th>{t('courses.priceLabel')}</th>
                        <th>{t('admin.actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map((course) => (
                        <tr key={course.id}>
                          <td>
                            <strong>{course.title}</strong>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {course.category} • {course.teacherName}
                            </div>
                          </td>
                          <td className="tabular-nums">{formatPrice(course.price)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => askDelete('course', course.id, course.title)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'enrollments' && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('admin.student')}</th>
                      <th>{t('auth.phone')}</th>
                      <th>{t('dashboard.course')}</th>
                      <th>{t('dashboard.date')}</th>
                      <th>{t('dashboard.status')}</th>
                      <th>{t('admin.manage')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEnrollments.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>{item.studentName}</td>
                        <td>{item.studentPhone}</td>
                        <td>{item.courseTitle}</td>
                        <td>{item.createdAt}</td>
                        <td>
                          <span className={getStatusBadgeClass(item.status)}>{item.status}</span>
                        </td>
                        <td>
                          <select
                            className="select"
                            style={{ width: 'auto', padding: '6px 10px' }}
                            value={item.status}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          >
                            <option value="Kutilmoqda">Kutilmoqda</option>
                            <option value="Tasdiqlangan">Tasdiqlangan</option>
                            <option value="Bekor qilindi">Bekor qilindi</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'teachers' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <form
                  onSubmit={handleCreateTeacher}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <h2 style={{ fontSize: 18, fontWeight: 800 }}>{t('admin.addTeacher')}</h2>

                  <div className="form-group">
                    <label className="form-label">{t('auth.fullName')}</label>
                    <input
                      className="input"
                      required
                      value={teacherForm.fullName}
                      onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                    />
                  </div>

                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">{t('courses.categoryLabel')}</label>
                      <input
                        className="input"
                        required
                        value={teacherForm.specialty}
                        onChange={(e) => setTeacherForm({ ...teacherForm, specialty: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('teachers.experience')}</label>
                      <input
                        className="input"
                        required
                        value={teacherForm.experience}
                        onChange={(e) => setTeacherForm({ ...teacherForm, experience: e.target.value })}
                        placeholder="4 yil"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('courses.details')}</label>
                    <textarea
                      className="textarea"
                      required
                      value={teacherForm.bio}
                      onChange={(e) => setTeacherForm({ ...teacherForm, bio: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    <Plus size={16} />
                    {t('admin.addTeacher')}
                  </button>
                </form>

                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('courses.mentor')}</th>
                        <th>{t('courses.categoryLabel')}</th>
                        <th>{t('admin.actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teachers.map((teacher) => (
                        <tr key={teacher.id}>
                          <td>
                            <strong>{teacher.fullName}</strong>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {t('teachers.experience')}: {teacher.experience}
                            </div>
                          </td>
                          <td>{teacher.specialty}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => askDelete('teacher', teacher.id, teacher.fullName)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <form
                  noValidate
                  onSubmit={handleCreateCategory}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <h2 style={{ fontSize: 18, fontWeight: 800 }}>{t('admin.addCategory')}</h2>

                  <div className="form-group">
                    <label className="form-label">{t('admin.categoryName')}</label>
                    <input
                      className="input"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('admin.categoryDescription')}</label>
                    <textarea
                      className="textarea"
                      value={categoryForm.description}
                      onChange={(e) =>
                        setCategoryForm({ ...categoryForm, description: e.target.value })
                      }
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    <Plus size={16} />
                    {t('admin.addCategory')}
                  </button>
                </form>

                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('admin.categoryName')}</th>
                        <th>{t('admin.categoryDescription')}</th>
                        <th>{t('admin.actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.length === 0 ? (
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            0
                          </td>
                        </tr>
                      ) : (
                        categories.map((category) => (
                          <tr key={category.id}>
                            <td style={{ fontWeight: 600 }}>{category.name}</td>
                            <td>{category.description || '-'}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  askDelete('category', category.id, category.name)
                                }
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'results' && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('admin.student')}</th>
                      <th>{t('dashboard.quiz')}</th>
                      <th>{t('dashboard.score')}</th>
                      <th>{t('dashboard.date')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizResults.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          0
                        </td>
                      </tr>
                    ) : (
                      quizResults.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 600 }}>{item.studentName || 'Mehmon'}</td>
                          <td>{item.quizTitle}</td>
                          <td>
                            <span className="badge badge-primary tabular-nums">
                              {item.correctCount}/{item.total} ({item.percentage}%)
                            </span>
                          </td>
                          <td>{item.completedAt}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'consultations' && (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('auth.fullName')}</th>
                      <th>{t('auth.phone')}</th>
                      <th>{t('dashboard.date')}</th>
                      <th>{t('dashboard.status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultations.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          0
                        </td>
                      </tr>
                    ) : (
                      consultations.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 600 }}>{item.fullName}</td>
                          <td>{item.phone}</td>
                          <td>{item.createdAt}</td>
                          <td>
                            <span className="badge badge-primary">{item.status}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <ConfirmModal
          open={confirmState.open}
          title={t('admin.confirmTitle')}
          message={`${t('admin.confirmDesc')} "${confirmState.label}"`}
          confirmLabel={t('admin.confirmDelete')}
          cancelLabel={t('quizzes.cancel')}
          loading={deleting}
          onConfirm={handleConfirmedDelete}
          onCancel={() => setConfirmState({ open: false, type: '', id: null, label: '' })}
        />
      </div>
    </section>
  )
}
