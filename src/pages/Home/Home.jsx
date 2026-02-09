import React from 'react'
import './Home.css'

import Navbar from '../../components/Navbar/Navbar'
import TitleCards from '../../components/TitleCards/TitleCards'
import Footer from '../../components/Footer/Footer'

import hero_banner from '../../assets/hero_banner.jpg'
import hero_title from '../../assets/hero_title.png'
import play_icon from '../../assets/play_icon.png'
import info_icon from '../../assets/info_icon.png'

const Home = () => {
  return (
    <div className="home">
      <Navbar />

      {/* Hero Section */}
      <div className="hero">
        <img src={hero_banner} alt="Hero Banner" className="banner-img" />

        <div className="hero-caption">
          <img src={hero_title} alt="Hero Title" className="hero-title" />

          <p>
            A young man in present-day Istanbul uncovers his connection to an
            ancient secret order and sets out on a mission to protect the city
            from an immortal threat.
          </p>

          <div className="hero-btns">
            <button className="btn">
              <img src={play_icon} alt="Play" />
              Watch now
            </button>

            <button className="btn dark-btn">
              <img src={info_icon} alt="Info" />
              Info
            </button>
          </div>

          {/* Default category */}
          <TitleCards />
        </div>
      </div>

      {/* Movie Rows */}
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
