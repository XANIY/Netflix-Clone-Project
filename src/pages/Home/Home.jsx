import React, { useEffect, useState } from 'react'
import './Home.css'

import Navbar from '../../components/Navbar/Navbar'
import TitleCards from '../../components/TitleCards/TitleCards'
import Footer from '../../components/Footer/Footer'
import { useLocation, useParams } from 'react-router-dom'
import cardsData from '../../assets/cards/Cards_data'

import play_icon from '../../assets/play_icon.png'
import info_icon from '../../assets/info_icon.png'

const API_KEY = import.meta.env.VITE_TMDB_KEY
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/original"
const MY_LIST_KEY = 'netflix_my_list'
const CHILDREN_MODE_KEY = 'netflix_children_mode'
const TMDB_OFFLINE_KEY = 'netflix_tmdb_offline'

const childrenSection = {
  heading: 'Children',
  rows: [
    { title: 'Family Movies', fetchPath: 'discover/movie?include_adult=false&with_genres=10751&sort_by=popularity.desc&language=en-US&page=1' },
    { title: 'Animated Favorites', fetchPath: 'discover/movie?include_adult=false&with_genres=16&sort_by=popularity.desc&language=en-US&page=1' },
    { title: 'Kids TV Shows', fetchPath: 'discover/tv?include_adult=false&with_genres=10762&sort_by=popularity.desc&language=en-US&page=1' },
    { title: 'Animated TV Shows', fetchPath: 'discover/tv?include_adult=false&with_genres=16&sort_by=popularity.desc&language=en-US&page=1' }
  ]
}

const browseSections = {
  home: {
    heading: 'Popular on Netflix',
    rows: [
      { title: 'Blockbuster Movies', category: 'top_rated' },
      { title: 'Trending Now', category: 'popular' },
      { title: 'New Releases', category: 'upcoming' },
      { title: 'Top 10 in India', category: 'now_playing' }
    ]
  },
  movies: {
    heading: 'Movies',
    rows: [
      { title: 'Popular Movies', category: 'popular' },
      { title: 'Top Rated Movies', category: 'top_rated' },
      { title: 'Upcoming Movies', category: 'upcoming' },
      { title: 'Now Playing', category: 'now_playing' }
    ]
  },
  'tv-shows': {
    heading: 'TV Shows',
    rows: [
      { title: 'Popular TV Shows', mediaType: 'tv', category: 'popular' },
      { title: 'Top Rated TV Shows', mediaType: 'tv', category: 'top_rated' },
      { title: 'On The Air', mediaType: 'tv', category: 'on_the_air' },
      { title: 'Airing Today', mediaType: 'tv', category: 'airing_today' }
    ]
  },
  'new-popular': {
    heading: 'New & Popular',
    rows: [
      { title: 'Trending This Week', fetchPath: 'trending/movie/week?language=en-US' },
      { title: 'New Movie Releases', category: 'upcoming' },
      { title: 'Popular Right Now', category: 'popular' },
      { title: 'Fresh TV Picks', mediaType: 'tv', category: 'on_the_air' }
    ]
  },
  languages: {
    heading: 'Browse by Languages',
    rows: [
      { title: 'Hindi Movies', fetchPath: 'discover/movie?with_original_language=hi&sort_by=popularity.desc&language=en-US&page=1' },
      { title: 'Korean Movies', fetchPath: 'discover/movie?with_original_language=ko&sort_by=popularity.desc&language=en-US&page=1' },
      { title: 'Japanese Movies', fetchPath: 'discover/movie?with_original_language=ja&sort_by=popularity.desc&language=en-US&page=1' },
      { title: 'French Movies', fetchPath: 'discover/movie?with_original_language=fr&sort_by=popularity.desc&language=en-US&page=1' }
    ]
  },
  'my-list': {
    heading: 'My List',
    rows: []
  }
}

const getSavedList = () => {
  try {
    return JSON.parse(localStorage.getItem(MY_LIST_KEY)) || []
  } catch {
    return []
  }
}

const getChildrenMode = () => localStorage.getItem(CHILDREN_MODE_KEY) === 'true'

const fallbackMovies = cardsData.map((card, index) => ({
  id: `local-${index}`,
  title: card.name,
  overview: 'Explore this featured title in your Netflix clone.',
  local_image: card.image,
  media_type: 'movie'
}))

const offlineRows = [
  { title: 'Featured', cards: fallbackMovies },
  { title: 'Trending Now', cards: [...fallbackMovies.slice(4), ...fallbackMovies.slice(0, 4)] },
  { title: 'New Releases', cards: [...fallbackMovies].reverse() },
  { title: 'Top Picks', cards: [...fallbackMovies.slice(7), ...fallbackMovies.slice(0, 7)] }
]

const fetchWithTimeout = async (url, timeout = 900) => {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, { signal: controller.signal })

    if (!response.ok) {
      throw new Error(`TMDB request failed with ${response.status}`)
    }

    return response.json()
  } finally {
    window.clearTimeout(timer)
  }
}

const Home = () => {
  const { section = 'home' } = useParams()
  const location = useLocation()

  const [movies, setMovies] = useState([])
  const [index, setIndex] = useState(0)
  const [trailerKey, setTrailerKey] = useState(null)
  const [isHeroLoading, setIsHeroLoading] = useState(true)
  const [isTmdbOffline, setIsTmdbOffline] = useState(() => sessionStorage.getItem(TMDB_OFFLINE_KEY) === 'true')
  const [myList, setMyList] = useState(() => getSavedList())
  const [isChildrenMode, setIsChildrenMode] = useState(() => getChildrenMode())

  const activeSection = isChildrenMode
    ? childrenSection
    : browseSections[section] || browseSections.home

  useEffect(() => {
    const fetchHero = async () => {
      setIsHeroLoading(true)
      setIndex(0)
      setTrailerKey(null)

      if (sessionStorage.getItem(TMDB_OFFLINE_KEY) === 'true') {
        setIsTmdbOffline(true)
        setMovies(fallbackMovies.slice(0, 5))
        setIsHeroLoading(false)
        return
      }

      try {
        const heroPath = isChildrenMode
          ? `discover/movie?api_key=${API_KEY}&include_adult=false&with_genres=10751&certification_country=US&certification.lte=PG&sort_by=popularity.desc&language=en-US&page=1`
          : `trending/all/week?api_key=${API_KEY}`

        const data = await fetchWithTimeout(
          `https://api.themoviedb.org/3/${heroPath}`
        )

        const heroMovies = data.results?.filter((movie) => movie.backdrop_path).slice(0, 5) || []

        if (heroMovies.length > 0) {
          setMovies(heroMovies)
          setIsTmdbOffline(false)
        } else {
          setMovies(fallbackMovies.slice(0, 5))
        }
      } catch (error) {
        console.error(error)
        sessionStorage.setItem(TMDB_OFFLINE_KEY, 'true')
        setIsTmdbOffline(true)
        setMovies(fallbackMovies.slice(0, 5))
      } finally {
        setIsHeroLoading(false)
      }
    }

    fetchHero()
  }, [isChildrenMode])

  useEffect(() => {
    if (movies.length === 0) return

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % movies.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [movies])

  useEffect(() => {
    if (movies.length === 0) return

    const fetchTrailer = async () => {
      const current = movies[index]

      if (current.local_image || sessionStorage.getItem(TMDB_OFFLINE_KEY) === 'true') {
        setTrailerKey(null)
        return
      }

      const type = current.media_type || 'movie'

      try {
        const data = await fetchWithTimeout(
          `https://api.themoviedb.org/3/${type}/${current.id}/videos?api_key=${API_KEY}`
        )

        const trailer =
          data.results?.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer"
          )

        setTrailerKey(trailer ? trailer.key : null)
      } catch (error) {
        console.error(error)
        sessionStorage.setItem(TMDB_OFFLINE_KEY, 'true')
        setIsTmdbOffline(true)
        setTrailerKey(null)
      }
    }

    fetchTrailer()

  }, [index, movies])

  useEffect(() => {
    const syncMyList = () => setMyList(getSavedList())

    window.addEventListener('my-list-updated', syncMyList)
    window.addEventListener('storage', syncMyList)

    return () => {
      window.removeEventListener('my-list-updated', syncMyList)
      window.removeEventListener('storage', syncMyList)
    }
  }, [])

  useEffect(() => {
    const syncChildrenMode = () => setIsChildrenMode(getChildrenMode())

    window.addEventListener('children-mode-updated', syncChildrenMode)
    window.addEventListener('storage', syncChildrenMode)

    return () => {
      window.removeEventListener('children-mode-updated', syncChildrenMode)
      window.removeEventListener('storage', syncChildrenMode)
    }
  }, [])

  useEffect(() => {
    if (!location.state?.scrollToBrowse || movies.length === 0) return

    const scrollTimer = window.setTimeout(() => {
      document.getElementById('browse-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 80)

    return () => window.clearTimeout(scrollTimer)
  }, [location.state, movies.length, section])

  if (movies.length === 0) {
    return (
      <div className="home">
        <Navbar />
        <div className="home-empty">
          {isHeroLoading ? "Loading..." : "Could not load movies right now."}
        </div>
      </div>
    )
  }

  const heroData = movies[index]

  const handleWatchNow = () => {
    if (!trailerKey) return
    window.location.href = `https://www.youtube.com/watch?v=${trailerKey}`
  }

  const handleInfo = () => {
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(heroData.title || heroData.name)}`
  }

  return (
    <div className="home">
      <Navbar />

      <div className="hero-slider">
        <div className="hero-slide">
          <img
            src={heroData.local_image || `${IMAGE_BASE_URL}${heroData.backdrop_path}`}
            alt=""
            className="banner-img"
          />

          <div className="hero-caption">
            <h1>{heroData.title || heroData.name}</h1>
            <p>{heroData.overview}</p>

            <div className="hero-btns">
              <button className="btn" onClick={handleWatchNow} disabled={!trailerKey}>
                <img src={play_icon} alt="" />
                Watch Trailer Now
              </button>

              <button className="btn dark-btn" onClick={handleInfo}>
                <img src={info_icon} alt="" />
                More Info
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="more-cards" id="browse-section">
        <h2 className="browse-heading">{activeSection.heading}</h2>

        {isTmdbOffline ? (
          offlineRows.map((row) => (
            <TitleCards key={row.title} title={row.title} cards={row.cards} />
          ))
        ) : !isChildrenMode && section === 'my-list' && myList.length > 0 ? (
          <TitleCards title="Saved to My List" cards={myList} />
        ) : activeSection.rows.length > 0 ? (
          activeSection.rows.map((row) => (
            <TitleCards
              key={row.title}
              title={row.title}
              category={row.category}
              mediaType={row.mediaType}
              fetchPath={row.fetchPath}
            />
          ))
        ) : (
          <div className="empty-list">
            <h2>Your list is empty</h2>
            <p>Movies and shows you add to My List will appear here.</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

export default Home
