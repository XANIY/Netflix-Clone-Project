import React, { useState, useEffect } from 'react'
import './Player.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { useParams, useNavigate } from 'react-router-dom'

const API_KEY = import.meta.env.VITE_TMDB_KEY

// Fallback trailer (Inception Official Trailer)
const FALLBACK_VIDEO = {
  key: "YoHD9XEInc0",
  name: "Official Trailer",
  type: "Trailer",
  published_at: "2010-05-10"
}

const Player = () => {

  const { id } = useParams()
  const navigate = useNavigate()

  const [videoData, setVideoData] = useState(null)
  const [movieData, setMovieData] = useState(null)

  useEffect(() => {

    const fetchMovie = async () => {
      try {
        let detailsResponse = await fetch(
          `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`
        )
        let details = await detailsResponse.json()

        if (details.success === false) {
          detailsResponse = await fetch(
            `https://api.themoviedb.org/3/tv/${id}?api_key=${API_KEY}&language=en-US`
          )
          details = await detailsResponse.json()
        }

        setMovieData(details.success === false ? null : details)

        let response = await fetch(
          `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API_KEY}&language=en-US`
        )

        let data = await response.json()

        // If empty, try TV endpoint
        if (!data.results || data.results.length === 0) {
          response = await fetch(
            `https://api.themoviedb.org/3/tv/${id}/videos?api_key=${API_KEY}&language=en-US`
          )
          data = await response.json()
        }

        if (!data.results || data.results.length === 0) {
          setVideoData(FALLBACK_VIDEO)
          return
        }

        const trailer =
          data.results.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer" &&
              video.official === true
          ) ||
          data.results.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer"
          ) ||
          data.results.find(
            (video) => video.site === "YouTube"
          )

        setVideoData(trailer || FALLBACK_VIDEO)

      } catch (error) {
        console.error("Video fetch error:", error)
        setVideoData(FALLBACK_VIDEO)
      }
    }

    fetchMovie()

  }, [id])

  if (!videoData) {
    return (
      <div className="player player-loading">
        <div className="netflix-loader"></div>
      </div>
    )
  }

  const closePlayer = () => {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }

    window.close()
  }

  return (
    <div className="player">
      {movieData?.backdrop_path && (
        <div
          className="player-backdrop"
          style={{
            backgroundImage: `url(https://image.tmdb.org/t/p/original${movieData.backdrop_path})`
          }}
        ></div>
      )}

      <button className="player-close" onClick={closePlayer} aria-label="Go back">
        <img src={back_arrow_icon} alt="" />
      </button>

      <div className="player-shell">
        <div className="player-video">
          <iframe
            src={`https://www.youtube.com/embed/${videoData.key}?autoplay=1&rel=0&modestbranding=1`}
            title={videoData.name || 'Trailer'}
            frameBorder="0"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        <div className="player-info">
          <div>
            <h1>{movieData?.title || movieData?.name || videoData.name}</h1>
            <div className="player-meta">
              <span>{movieData?.release_date?.slice(0, 4) || movieData?.first_air_date?.slice(0, 4) || videoData.published_at?.slice(0, 4)}</span>
              {movieData?.vote_average ? <span>{movieData.vote_average.toFixed(1)} Match</span> : null}
              {movieData?.runtime ? <span>{movieData.runtime}m</span> : null}
              {movieData?.number_of_seasons ? <span>{movieData.number_of_seasons} Seasons</span> : null}
              <span>{videoData.type}</span>
            </div>
            <p>{movieData?.overview || videoData.name}</p>
          </div>

          <div className="player-details">
            <p><span>Trailer:</span> {videoData.name}</p>
            <p><span>Released:</span> {movieData?.release_date || movieData?.first_air_date || videoData.published_at?.slice(0, 10)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Player
