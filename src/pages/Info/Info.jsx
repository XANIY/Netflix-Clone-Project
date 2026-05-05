import React from 'react'
import './Info.css'
import { Link, Navigate, useParams } from 'react-router-dom'
import logo from '../../assets/logo.png'

const infoContent = {
  'audio-and-subtitles': {
    title: 'Audio and Subtitles',
    description: 'Choose subtitle, caption, and audio language settings for a better watching experience.',
    points: ['Browse available subtitles before playback.', 'Switch audio languages from the player controls.', 'Use captions when available for supported titles.']
  },
  'help-center': {
    title: 'Help Center',
    description: 'Find quick help for account access, playback, profiles, billing, and device setup.',
    points: ['Reset sign-in issues.', 'Fix playback and streaming errors.', 'Learn how to manage profiles and settings.']
  },
  'gift-cards': {
    title: 'Gift Cards',
    description: 'Learn how gift cards can be used to start or continue a membership.',
    points: ['Redeem a gift code on your account.', 'Check balance and usage details.', 'Gift entertainment to friends or family.']
  },
  'media-centre': {
    title: 'Media Centre',
    description: 'Explore updates, brand resources, release news, and official media information.',
    points: ['View show and movie announcements.', 'Find brand and press resources.', 'Follow featured release updates.']
  },
  'investor-relations': {
    title: 'Investor Relations',
    description: 'Read company performance information, reports, and shareholder updates.',
    points: ['Review quarterly updates.', 'Follow company announcements.', 'Access investor resources.']
  },
  jobs: {
    title: 'Jobs',
    description: 'Discover roles across entertainment, engineering, product, design, and operations.',
    points: ['Explore open teams and locations.', 'Learn about culture and benefits.', 'Prepare for the hiring process.']
  },
  'terms-of-use': {
    title: 'Terms of Use',
    description: 'Understand the rules for using this Netflix clone experience and its content.',
    points: ['Review account usage expectations.', 'Understand service limitations.', 'Learn about acceptable use.']
  },
  privacy: {
    title: 'Privacy',
    description: 'See how profile, viewing, and preference information may be handled in this app.',
    points: ['Understand saved preferences.', 'Review local browser storage usage.', 'Manage your data choices.']
  },
  'legal-notices': {
    title: 'Legal Notices',
    description: 'Read legal notices related to branding, content, APIs, and third-party services.',
    points: ['This project is a clone for learning.', 'Movie data is powered by third-party APIs.', 'All trademarks belong to their owners.']
  },
  'cookie-preferences': {
    title: 'Cookie Preferences',
    description: 'Control browser preferences and saved local settings used by this app.',
    points: ['Theme choices are stored locally.', 'My List items are saved in browser storage.', 'Clear browser data to reset preferences.']
  },
  'corporate-information': {
    title: 'Corporate Information',
    description: 'Find general company-style details and app information.',
    points: ['Netflix Clone demo application.', 'Built with React and TMDB data.', 'Created for portfolio and learning use.']
  },
  'contact-us': {
    title: 'Contact Us',
    description: 'Reach support-style contact options for help, feedback, or questions.',
    points: ['Use Help Center for common issues.', 'Share feedback about the app experience.', 'Report playback or content display problems.']
  }
}

const Info = () => {
  const { topic } = useParams()
  const content = infoContent[topic]

  if (!content) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="info-page">
      <header className="info-header">
        <Link to="/" aria-label="Back to home">
          <img src={logo} alt="Netflix" />
        </Link>
        <Link className="info-home-link" to="/">Home</Link>
      </header>

      <section className="info-hero">
        <p>Netflix Clone</p>
        <h1>{content.title}</h1>
        <span>{content.description}</span>
      </section>

      <section className="info-card">
        {content.points.map((point) => (
          <div className="info-row" key={point}>
            <strong>{point}</strong>
            <p>Tap Home anytime to return to browsing movies and shows.</p>
          </div>
        ))}
      </section>
    </main>
  )
}

export default Info
