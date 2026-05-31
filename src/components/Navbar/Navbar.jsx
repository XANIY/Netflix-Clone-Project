import React, { useEffect, useRef, useState } from 'react'
import './Navbar.css'
import search_icon from '../../assets/search_icon.svg'
import logo from '../../assets/logo.png'
import bell_icon from '../../assets/bell_icon.svg'
import profile_img from '../../assets/profile_img.png'
import caret_icon from '../../assets/caret_icon.svg'
import { logout, verifyPassword } from '../../firebase'
import { NavLink, Link, useNavigate } from 'react-router-dom'

const API_KEY = import.meta.env.VITE_TMDB_KEY
const THEME_KEY = 'netflix_theme'
const CHILDREN_MODE_KEY = 'netflix_children_mode'
const childrenGenreIds = [16, 10751]

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'TV Shows', path: '/browse/tv-shows' },
  { label: 'Movies', path: '/browse/movies' },
  { label: 'New & Popular', path: '/browse/new-popular' },
  { label: 'My List', path: '/browse/my-list' },
  { label: 'Browse by Languages', path: '/browse/languages' }
]

const Navbar = () => {
  const navigate = useNavigate()

  const navRef = useRef(null)
  const notificationRef = useRef(null)
  const customizeRef = useRef(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [newReleases, setNewReleases] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [showCustomize, setShowCustomize] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark')
  const [isChildrenMode, setIsChildrenMode] = useState(() => localStorage.getItem(CHILDREN_MODE_KEY) === 'true')
  const [showParentCheck, setShowParentCheck] = useState(false)
  const [parentPassword, setParentPassword] = useState("")
  const [parentCheckError, setParentCheckError] = useState("")
  const [isVerifyingParent, setIsVerifyingParent] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('white-theme', theme === 'white')
    document.body.classList.toggle('glass-theme', theme === 'glass')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    const syncChildrenMode = () => {
      setIsChildrenMode(localStorage.getItem(CHILDREN_MODE_KEY) === 'true')
    }

    window.addEventListener('children-mode-updated', syncChildrenMode)
    window.addEventListener('storage', syncChildrenMode)

    return () => {
      window.removeEventListener('children-mode-updated', syncChildrenMode)
      window.removeEventListener('storage', syncChildrenMode)
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (!navRef.current) return

      if (window.scrollY > 80) {
        navRef.current.classList.add('nav-dark')
      } else {
        navRef.current.classList.remove('nav-dark')
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target) &&
        customizeRef.current &&
        !customizeRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
        setShowCustomize(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
      if (searchQuery.trim() === "") {
      return
    }

    const fetchSearch = async () => {
      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}&include_adult=false`
        )
        const data = await response.json()
        const results = isChildrenMode
          ? (data.results || []).filter((item) =>
              item.media_type !== 'person' &&
              item.genre_ids?.some((genreId) => childrenGenreIds.includes(genreId))
            )
          : (data.results || []).filter((item) => item.media_type !== 'person')

        setSearchResults(results)
        setShowResults(true)
      } catch (error) {
        console.error(error)
      }
    }

    const debounce = setTimeout(fetchSearch, 400)
    return () => clearTimeout(debounce)

  }, [isChildrenMode, searchQuery])

  const handleMovieClick = (id) => {
    setSearchQuery("")
    setSearchResults([])
    setShowResults(false)
    setIsSearchOpen(false)
    window.open(`/player/${id}`, '_blank', 'noopener,noreferrer')
  }

  const handleSearchChange = (event) => {
    const value = event.target.value

    setSearchQuery(value)

    if (value.trim() === "") {
      setSearchResults([])
      setShowResults(false)
    }
  }

  const fetchNewReleases = async () => {
    if (newReleases.length > 0) return

    setNotificationsLoading(true)

    try {
      const movieUrl = isChildrenMode
        ? `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&include_adult=false&with_genres=10751&sort_by=popularity.desc&language=en-US&page=1`
        : `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}&language=en-US&page=1`

      const showsUrl = isChildrenMode
        ? `https://api.themoviedb.org/3/discover/tv?api_key=${API_KEY}&include_adult=false&with_genres=10762&sort_by=popularity.desc&language=en-US&page=1`
        : `https://api.themoviedb.org/3/tv/on_the_air?api_key=${API_KEY}&language=en-US&page=1`

      const [moviesResponse, showsResponse] = await Promise.all([
        fetch(movieUrl),
        fetch(showsUrl)
      ])

      const [moviesData, showsData] = await Promise.all([
        moviesResponse.json(),
        showsResponse.json()
      ])

      const movies = (moviesData.results || []).map((item) => ({
        ...item,
        media_type: 'movie',
        release_label: item.release_date
      }))

      const shows = (showsData.results || []).map((item) => ({
        ...item,
        media_type: 'tv',
        release_label: item.first_air_date
      }))

      setNewReleases(
        [...movies, ...shows]
          .filter((item) => item.backdrop_path && item.overview)
          .sort((a, b) => new Date(b.release_label || 0) - new Date(a.release_label || 0))
          .slice(0, 8)
      )
    } catch (error) {
      console.error(error)
    } finally {
      setNotificationsLoading(false)
    }
  }

  const handleBellClick = () => {
    const nextState = !showNotifications
    setShowNotifications(nextState)

    if (nextState) {
      fetchNewReleases()
    }
  }

  const handleChildrenClick = () => {
    if (isChildrenMode) {
      setShowParentCheck(true)
      setParentPassword("")
      setParentCheckError("")
      setShowNotifications(false)
      setShowCustomize(false)
      return
    }

    enableChildrenMode()
  }

  const enableChildrenMode = (shouldScroll = true) => {
    localStorage.setItem(CHILDREN_MODE_KEY, "true")
    setIsChildrenMode(true)
    setSearchQuery("")
    setSearchResults([])
    setShowResults(false)
    setNewReleases([])
    window.dispatchEvent(new Event('children-mode-updated'))

    if (shouldScroll) {
      navigate('/', { state: { scrollToBrowse: true } })
    }
  }

  const exitChildrenMode = () => {
    localStorage.setItem(CHILDREN_MODE_KEY, "false")
    setIsChildrenMode(false)
    setSearchQuery("")
    setSearchResults([])
    setShowResults(false)
    setNewReleases([])
    window.dispatchEvent(new Event('children-mode-updated'))
    navigate('/', { state: { scrollToBrowse: true } })
  }

  const handleParentCheckSubmit = async (event) => {
    event.preventDefault()

    if (!parentPassword.trim()) {
      setParentCheckError("Enter the parent password.")
      return
    }

    setIsVerifyingParent(true)
    setParentCheckError("")

    try {
      await verifyPassword(parentPassword)
      setShowParentCheck(false)
      setParentPassword("")
      exitChildrenMode()
    } catch (error) {
      console.error(error)
      setParentCheckError("Incorrect password. Try again.")
    } finally {
      setIsVerifyingParent(false)
    }
  }

  const handleNotificationClick = (item) => {
    setShowNotifications(false)
    window.open(`/player/${item.id}`, '_blank', 'noopener,noreferrer')
  }

  const handleCustomizeClick = () => {
    setShowCustomize((current) => !current)
    setShowNotifications(false)
  }

  const scrollToBrowseSection = () => {
    window.setTimeout(() => {
      document.getElementById('browse-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 80)
  }

  return (
    <div ref={navRef} className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-logo" aria-label="Netflix Home">
          <img src={logo} alt="Netflix" />
        </Link>
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                state={{ scrollToBrowse: true }}
                end={item.path === '/'}
                onClick={scrollToBrowseSection}
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="navbar-right">

        <div className={`search-container ${isSearchOpen ? "active" : ""}`}>
          
          <button
            className="search-button"
            type="button"
            aria-label="Search"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
          >
            <img src={search_icon} alt="" />
          </button>

          <input
            type="text"
            className="search-input"
            placeholder="Search for movies or TV shows"
            value={searchQuery}
            onChange={handleSearchChange}
          />

          {showResults && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(movie => (
                <div
                  key={`${movie.media_type}-${movie.id}`}
                  className="search-item"
                  onClick={() => handleMovieClick(movie.id)}
                >
                  {movie.title || movie.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className={isChildrenMode ? 'children-button active' : 'children-button'}
          type="button"
          onClick={handleChildrenClick}
        >
          {isChildrenMode ? 'Exit Children' : 'Children'}
        </button>

        <div className="notification-wrapper" ref={notificationRef}>
          <button
            className="notification-button"
            type="button"
            onClick={handleBellClick}
            aria-label="New releases"
          >
            <img src={bell_icon} alt="" className="icons" />
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="notification-panel">
              <div className="notification-header">
                <h3>New Releases</h3>
                <span>{newReleases.length || ''}</span>
              </div>

              {notificationsLoading ? (
                <p className="notification-empty">Loading new shows...</p>
              ) : newReleases.length > 0 ? (
                <div className="notification-list">
                  {newReleases.map((item) => (
                    <button
                      className="notification-item"
                      key={`${item.media_type}-${item.id}`}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                    >
                      <img
                        src={`https://image.tmdb.org/t/p/w300${item.backdrop_path}`}
                        alt=""
                      />
                      <span>
                        <strong>{item.title || item.name}</strong>
                        <small>{item.media_type === 'tv' ? 'New show' : 'New movie'} - {item.release_label}</small>
                        <em>{item.overview}</em>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="notification-empty">No new releases found right now.</p>
              )}
            </div>
          )}
        </div>

        <div className="navbar-profile">
          <img src={profile_img} alt="Profile" className="profile" />
          <img src={caret_icon} alt="Menu" />

          <div className="dropdown">
            <p onClick={() => logout().catch(console.error)}>Sign Out from Netflix</p>
          </div>
        </div>

        <div className="customize-wrapper" ref={customizeRef}>
          <button
            className="customize-button"
            type="button"
            onClick={handleCustomizeClick}
            aria-label="Customize Netflix clone"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {showCustomize && (
            <div className="customize-panel">
              <h3>Customization</h3>

              <div className="theme-options" role="group" aria-label="Theme options">
                <button
                  className={theme === 'dark' ? 'theme-option active' : 'theme-option'}
                  type="button"
                  onClick={() => setTheme('dark')}
                >
                  Dark
                </button>
                <button
                  className={theme === 'white' ? 'theme-option active' : 'theme-option'}
                  type="button"
                  onClick={() => setTheme('white')}
                >
                  White
                </button>
                <button
                  className={theme === 'glass' ? 'theme-option active' : 'theme-option'}
                  type="button"
                  onClick={() => setTheme('glass')}
                >
                  Glass
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {showParentCheck && (
        <div className="parent-check-overlay" role="presentation">
          <form className="parent-check-modal" onSubmit={handleParentCheckSubmit}>
            <h2>Parent verification</h2>
            <p>Enter the account password to exit Children mode.</p>

            <input
              type="password"
              value={parentPassword}
              onChange={(event) => setParentPassword(event.target.value)}
              placeholder="Password"
              autoFocus
            />

            {parentCheckError && (
              <span className="parent-check-error">{parentCheckError}</span>
            )}

            <div className="parent-check-actions">
              <button
                type="button"
                onClick={() => {
                  setShowParentCheck(false)
                  setParentPassword("")
                  setParentCheckError("")
                }}
              >
                Cancel
              </button>
              <button type="submit" disabled={isVerifyingParent}>
                {isVerifyingParent ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Navbar
