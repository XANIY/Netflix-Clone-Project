import React, { useEffect, useState } from 'react'
import './Home.css'

import Navbar from '../../components/Navbar/Navbar'
import TitleCards from '../../components/TitleCards/TitleCards'
import Footer from '../../components/Footer/Footer'

import play_icon from '../../assets/play_icon.png'
import info_icon from '../../assets/info_icon.png'

const API_KEY = import.meta.env.VITE_TMDB_KEY
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/original"

const Home = () => {

  const [movies, setMovies] = useState([])
  const [index, setIndex] = useState(0)
  const [trailerKey, setTrailerKey] = useState(null)

  // Fetch trending list
  useEffect(() => {
    const fetchHero = async () => {
      const response = await fetch(
        `https://api.themoviedb.org/3/trending/all/week?api_key=${API_KEY}`
      )
      const data = await response.json()

      if (data.results?.length) {
        setMovies(data.results.slice(0, 5))
      }
    }

    fetchHero()
  }, [])

  // Auto slide
  useEffect(() => {
    if (movies.length === 0) return

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % movies.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [movies])

  // Fetch trailer for current hero
  useEffect(() => {
    if (movies.length === 0) return

    const fetchTrailer = async () => {
      const current = movies[index]
      const type = current.media_type // movie or tv

      let response = await fetch(
        `https://api.themoviedb.org/3/${type}/${current.id}/videos?api_key=${API_KEY}`
      )

      const data = await response.json()

      const trailer =
        data.results?.find(
          (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer"
        )

      setTrailerKey(trailer ? trailer.key : null)
    }

    fetchTrailer()

  }, [index, movies])

  if (movies.length === 0) return null

  const heroData = movies[index]

  const handleWatchNow = () => {
    if (!trailerKey) return
    window.location.href = `https://www.youtube.com/watch?v=${trailerKey}`
  }

  const handleInfo = () => {
    window.location.href = `https://www.google.com/search?q=${heroData.title || heroData.name}`
  }

  return (
    <div className="home">
      <Navbar />

      <div className="hero-slider">
        <div
          className="hero-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {movies.map((movie, i) => (
            <div className="hero-slide" key={i}>
              <img
                src={`${IMAGE_BASE_URL}${movie.backdrop_path}`}
                alt=""
                className="banner-img"
              />

              <div className="hero-caption">
                <h1>{movie.title || movie.name}</h1>
                <p>{movie.overview}</p>

                <div className="hero-btns">
                  <button className="btn" onClick={handleWatchNow}>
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
          ))}
        </div>
      </div>

      <div className="more-cards">
        <TitleCards title="Blockbuster Movies" category={"top_rated"} />
        <TitleCards title="Trending Now" category={"popular"} />
        <TitleCards title="New Releases" category={"upcoming"} />
        <TitleCards title="Top 10 in India" category={"now_playing"} />
      </div>

      <Footer />
    </div>
  )
}

export default Home
