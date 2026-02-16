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

  useEffect(() => {

    const fetchVideo = async () => {
      try {

        // Try movie endpoint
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

    fetchVideo()

  }, [id])

  if (!videoData) {
    return null
  }

  return (
    <div className="player">
      <img
        src={back_arrow_icon}
        alt="Back"
        onClick={() => navigate(-1)}
      />

      <iframe
        width="90%"
        height="90%"
        src={`https://www.youtube.com/embed/${videoData.key}`}
        title="Trailer"
        frameBorder="0"
        allowFullScreen
      ></iframe>

      <div className="player-info">
        <p>{videoData.published_at?.slice(0, 10)}</p>
        <p>{videoData.name}</p>
        <p>{videoData.type}</p>
      </div>
    </div>
  )
}

export default Player
