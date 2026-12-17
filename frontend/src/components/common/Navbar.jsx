import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { GraduationCap, LogOut, Menu, Moon, Shield, Sun, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getInitials } from '../../utils/formatters'

const NAV_ITEMS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/courses', key: 'nav.courses' },
  { to: '/teachers', key: 'nav.teachers' },
  { to: '/quizzes', key: 'nav.quizzes' },
]

export function Navbar() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { t, i18n } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleLogout() {
    setMenuOpen(false)
    navigate('/')
    logout()
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLanguageChange(event) {
    i18n.changeLanguage(event.target.value)
  }

  const accountPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'student' ? '/dashboard' : '/profile'

  return (
    <header className={scrolled ? 'navbar scrolled' : 'navbar'}>
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <GraduationCap size={20} />
          </span>
          <span>BilimHub</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <select
            className="lang-select"
            value={i18n.language}
            onChange={handleLanguageChange}
            aria-label="Language"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {user ? (
            <>
              <Link to={accountPath} className="user-chip">
                <span className="user-chip-avatar">{getInitials(user.fullName)}</span>
                <span>{user.fullName.split(' ')[0]}</span>
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn-secondary btn-sm">
                  <Shield size={15} />
                  {t('nav.admin')}
                </Link>
              )}
              <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
                <LogOut size={15} />
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                {t('nav.signIn')}
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                {t('nav.signUp')}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={menuOpen ? 'mobile-menu open' : 'mobile-menu'}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            {t(item.key)}
          </NavLink>
        ))}

        <div style={{ display: 'flex', gap: 10, padding: '8px 0' }}>
          <select
            className="lang-select"
            value={i18n.language}
            onChange={handleLanguageChange}
            aria-label="Language"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>

          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

        {user ? (
          <>
            <Link to={accountPath} onClick={closeMenu} className="btn btn-secondary btn-sm">
              {t('nav.cabinet')} ({user.fullName})
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" onClick={closeMenu} className="btn btn-secondary btn-sm">
                <Shield size={15} />
                {t('nav.admin')}
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
              <LogOut size={15} />
              {t('nav.logout')}
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu} className="btn btn-secondary btn-sm">
              {t('nav.signIn')}
            </Link>
            <Link to="/register" onClick={closeMenu} className="btn btn-primary btn-sm">
              {t('nav.signUp')}
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
