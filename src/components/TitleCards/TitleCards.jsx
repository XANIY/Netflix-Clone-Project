import React, { useRef, useEffect, useState } from 'react'
import './TitleCards.css'
import { Link } from 'react-router-dom'

const MY_LIST_KEY = 'netflix_my_list'

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0MjA2NTczZGUwMmE1MWJmMjE4MzBiY2VhOWRlOGRiYyIsIm5iZiI6MTc2OTYyNTM2NC4zODQsInN1YiI6IjY5N2E1NzE0M2JiZDdjZjY4NGExZDYzNiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.iPwr90Jx7BzBrwwFCLBPaJLATMJhSZj3CZUPYuhIM5M'
  }
}

const getSavedList = () => {
  try {
    return JSON.parse(localStorage.getItem(MY_LIST_KEY)) || []
  } catch {
    return []
  }
}

const TitleCards = ({ title, category, mediaType = 'movie', fetchPath, cards }) => {
  const [apiData, setApiData] = useState([])
  const [savedIds, setSavedIds] = useState(() => getSavedList().map((movie) => movie.id))
  const cardsRef = useRef(null)
  const scrollIntervalRef = useRef(null)

  const handleWheel = (event) => {
    event.preventDefault()
    cardsRef.current.scrollLeft += event.deltaY
  }

  const getCardScrollAmount = () => {
    if (!cardsRef.current) return

    const firstCard = cardsRef.current.querySelector('.card')
    if (!firstCard) return 250

    const listStyles = window.getComputedStyle(cardsRef.current)
    const gap = parseFloat(listStyles.columnGap || listStyles.gap) || 0
    return firstCard.offsetWidth + gap
  }

  const handleRowScroll = (direction) => {
    if (!cardsRef.current) return

    const scrollAmount = getCardScrollAmount()

    cardsRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    })
  }

  const stopContinuousScroll = () => {
    if (!scrollIntervalRef.current) return

    window.clearInterval(scrollIntervalRef.current)
    scrollIntervalRef.current = null
  }

  const startContinuousScroll = (direction) => {
    stopContinuousScroll()
    handleRowScroll(direction)
    scrollIntervalRef.current = window.setInterval(() => {
      handleRowScroll(direction)
    }, 260)
  }

  useEffect(() => {
    if (cards) return

    setApiData([])

    const url = fetchPath
      ? `https://api.themoviedb.org/3/${fetchPath}`
      : `https://api.themoviedb.org/3/${mediaType}/${category ?? 'now_playing'}?language=en-US&page=1`

    fetch(
      url,
      options
    )
      .then(res => res.json())
      .then(res => setApiData(res.results || []))
      .catch(err => console.error(err))
  }, [cards, category, fetchPath, mediaType])

  useEffect(() => {
    const ref = cardsRef.current
    if (!ref) return

    ref.addEventListener('wheel', handleWheel)

    return () => {
      ref.removeEventListener('wheel', handleWheel)
    }
  }, [])

  useEffect(() => {
    const syncSavedIds = () => {
      setSavedIds(getSavedList().map((movie) => movie.id))
    }

    window.addEventListener('my-list-updated', syncSavedIds)
    window.addEventListener('storage', syncSavedIds)

    return () => {
      window.removeEventListener('my-list-updated', syncSavedIds)
      window.removeEventListener('storage', syncSavedIds)
      stopContinuousScroll()
    }
  }, [])

  const handleAddToList = (event, card) => {
    event.preventDefault()
    event.stopPropagation()

    const savedList = getSavedList()

    if (savedList.some((movie) => movie.id === card.id)) {
      return
    }

    const listItem = {
      id: card.id,
      title: card.title || card.name || card.original_title || card.original_name,
      backdrop_path: card.backdrop_path,
      media_type: card.media_type || mediaType
    }

    const updatedList = [listItem, ...savedList]
    localStorage.setItem(MY_LIST_KEY, JSON.stringify(updatedList))
    setSavedIds(updatedList.map((movie) => movie.id))
    window.dispatchEvent(new Event('my-list-updated'))
  }

  const displayCards = cards || apiData

  return (
    <div className="title-cards">
      <h2>{title ?? 'Popular on Netflix'}</h2>

      <div className="card-row">
        <button
          className="row-arrow row-arrow-left"
          type="button"
          onClick={() => handleRowScroll('left')}
          onMouseDown={() => startContinuousScroll('left')}
          onMouseUp={stopContinuousScroll}
          onMouseLeave={stopContinuousScroll}
          onTouchStart={() => startContinuousScroll('left')}
          onTouchEnd={stopContinuousScroll}
          onTouchCancel={stopContinuousScroll}
          aria-label={`Scroll ${title ?? 'movies'} left`}
        >
          ‹
        </button>

        <div className="card-list" ref={cardsRef}>
          {displayCards.map((card) => (
            card.backdrop_path && (
              <div className="card" key={card.id}>
                <Link
                  to={`/player/${card.id}`}
                  className="card-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={`https://image.tmdb.org/t/p/w500${card.backdrop_path}`}
                    alt={card.title || card.name || card.original_title || card.original_name}
                  />
                  <p>{card.title || card.name || card.original_title || card.original_name}</p>
                </Link>

                <button
                  className={savedIds.includes(card.id) ? 'my-list-btn added' : 'my-list-btn'}
                  onClick={(event) => handleAddToList(event, card)}
                  type="button"
                >
                  {savedIds.includes(card.id) ? 'Added' : '+ My List'}
                </button>
              </div>
            )
          ))}
        </div>

        <button
          className="row-arrow row-arrow-right"
          type="button"
          onClick={() => handleRowScroll('right')}
          onMouseDown={() => startContinuousScroll('right')}
          onMouseUp={stopContinuousScroll}
          onMouseLeave={stopContinuousScroll}
          onTouchStart={() => startContinuousScroll('right')}
          onTouchEnd={stopContinuousScroll}
          onTouchCancel={stopContinuousScroll}
          aria-label={`Scroll ${title ?? 'movies'} right`}
        >
          ›
        </button>
      </div>
    </div>
  )
}

export default TitleCards
