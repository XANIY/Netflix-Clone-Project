import React, { useRef, useEffect, useState } from 'react'
import './TitleCards.css'
 import cards_data from '../../assets/cards/cards_data'
import { Link } from 'react-router-dom'

const TitleCards = ({ title, category }) => {
  const [apiData, setApiData] = useState([])
  const cardsRef = useRef(null)

  const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0MjA2NTczZGUwMmE1MWJmMjE4MzBiY2VhOWRlOGRiYyIsIm5iZiI6MTc2OTYyNTM2NC4zODQsInN1YiI6IjY5N2E1NzE0M2JiZDdjZjY4NGExZDYzNiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.iPwr90Jx7BzBrwwFCLBPaJLATMJhSZj3CZUPYuhIM5M'
    }
  }

  const handleWheel = (event) => {
    event.preventDefault()
    cardsRef.current.scrollLeft += event.deltaY
  }

  useEffect(() => {
    // fetch movies based on category
    fetch(
      `https://api.themoviedb.org/3/movie/${category ?? 'now_playing'}?language=en-US&page=1`,
      options
    )
      .then(res => res.json())
      .then(res => setApiData(res.results || []))
      .catch(err => console.error(err))

    const ref = cardsRef.current
    if (!ref) return

    ref.addEventListener('wheel', handleWheel)

    return () => {
      ref.removeEventListener('wheel', handleWheel)
    }
  }, [category])

  return (
    <div className="title-cards">
      <h2>{title ?? 'Popular on Netflix'}</h2>

      <div className="card-list" ref={cardsRef}>
        {apiData.map((card) => (
          card.backdrop_path && (
            <Link to={`/player/${card.id}`} className="card" key={card.id}>
              <img
                src={`https://image.tmdb.org/t/p/w500${card.backdrop_path}`}
                alt={card.original_title}
              />
              <p>{card.original_title}</p>
            </Link>
          )
        ))}
      </div>
    </div>
  )
}

export default TitleCards
