import React from 'react'
import './Footer.css'
import youtube_icon from '../../assets/youtube_icon.png'
import twitter_icon from '../../assets/twitter_icon.png'
import facebook_icon from '../../assets/facebook_icon.png'
import instagram_icon from '../../assets/instagram_icon.png'
import { Link } from 'react-router-dom'

const footerLinks = [
  { label: 'Audio and Subtitles', path: '/info/audio-and-subtitles' },
  { label: 'Help Center', path: '/info/help-center' },
  { label: 'Gift Cards', path: '/info/gift-cards' },
  { label: 'Media Centre', path: '/info/media-centre' },
  { label: 'Investor Relations', path: '/info/investor-relations' },
  { label: 'Jobs', path: '/info/jobs' },
  { label: 'Terms of Use', path: '/info/terms-of-use' },
  { label: 'Privacy', path: '/info/privacy' },
  { label: 'Legal Notices', path: '/info/legal-notices' },
  { label: 'Cookie Preferences', path: '/info/cookie-preferences' },
  { label: 'Corporate Information', path: '/info/corporate-information' },
  { label: 'Contact Us', path: '/info/contact-us' }
]

const Footer = () => {
  return (
    <div className="footer">
      <div className="footer-icons">
        <a href="https://www.youtube.com/Netflix" target="_blank" rel="noopener noreferrer" aria-label="Netflix on YouTube">
          <img src={youtube_icon} alt="" />
        </a>
        <a href="https://x.com/Netflix" target="_blank" rel="noopener noreferrer" aria-label="Netflix on X">
          <img src={twitter_icon} alt="" />
        </a>
        <a href="https://www.facebook.com/netflix" target="_blank" rel="noopener noreferrer" aria-label="Netflix on Facebook">
          <img src={facebook_icon} alt="" />
        </a>
        <a href="https://www.instagram.com/netflix/" target="_blank" rel="noopener noreferrer" aria-label="Netflix on Instagram">
          <img src={instagram_icon} alt="" />
        </a>
      </div>

      <ul>
        {footerLinks.map((item) => (
          <li key={item.path}>
            <Link to={item.path}>{item.label}</Link>
          </li>
        ))}
      </ul>

      <p className="copyright-text">(c) 2026 Netflix Clone</p>
    </div>
  )
}

export default Footer
