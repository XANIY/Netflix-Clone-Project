import React, { useEffect, useRef, useState } from 'react'
import './Navbar.css'
import search_icon from '../../assets/search_icon.svg'


import logo from '../../assets/logo.png'
import bell_icon from '../../assets/bell_icon.svg'
import profile_img from '../../assets/profile_img.png'
import caret_icon from '../../assets/caret_icon.svg'
import { logout } from '../../firebase'
import { useNavigate } from 'react-router-dom'

const API_KEY = "4206573de02a51bf21830bcea9de8dbc"

const Navbar = () => {

  const navRef = useRef(null)
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        navRef.current.classList.add('nav-dark')
      } else {
        navRef.current.classList.remove('nav-dark')
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Search logic
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([])
      setShowResults(false)
      return
    }

    const fetchSearch = async () => {
      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${searchQuery}`
        )
        const data = await response.json()
        setSearchResults(data.results || [])
        setShowResults(true)
      } catch (error) {
        console.error(error)
      }
    }

    const debounce = setTimeout(fetchSearch, 400)
    return () => clearTimeout(debounce)

  }, [searchQuery])

  const handleMovieClick = (id) => {
    setSearchQuery("")
    setShowResults(false)
    setIsSearchOpen(false)
    navigate(`/player/${id}`)
  }

  return (
    <div ref={navRef} className="navbar">
      <div className="navbar-left">
        <img src={logo} alt="Netflix" />
        <ul>
          <li>Home</li>
          <li>TV Shows</li>
          <li>Movies</li>
          <li>New & Popular</li>
          <li>My List</li>
          <li>Browse by Languages</li>
        </ul>
      </div>

      <div className="navbar-right">

        {/* NETFLIX STYLE SEARCH */}
        <div className={`search-container ${isSearchOpen ? "active" : ""}`}>
          
          <div 
            className="search-icon"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
          >
            
            <img 
  src={search_icon}
  alt="search"
  className="search-icon"
  onClick={() => setIsSearchOpen(!isSearchOpen)}
/>

          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search for movies or TV shows"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {showResults && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(movie => (
                <div
                  key={movie.id}
                  className="search-item"
                  onClick={() => handleMovieClick(movie.id)}
                >
                  {movie.title}
                </div>
              ))}
            </div>
          )}
        </div>

        <p>Children</p>
        <img src={bell_icon} alt="Notifications" className="icons" />

        <div className="navbar-profile">
          <img src={profile_img} alt="Profile" className="profile" />
          <img src={caret_icon} alt="Menu" />

          <div className="dropdown">
            <p onClick={() => logout()}>Sign Out from Netflix</p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Navbar
