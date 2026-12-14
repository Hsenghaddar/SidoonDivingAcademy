import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import DiveExperience from './explore/DiveExperience.jsx'
import './Explore.css'

const asset = (name) => `${import.meta.env.BASE_URL}explore/${name}`

const sites = [
  ['Saida', 'site-saida.png', 'Explore the underwater world of Saida, where divers can discover rocky reefs, colorful marine life, fascinating underwater landscapes, and hidden treasures along Lebanon’s Mediterranean coast.', 'The Sea Castle of Saida at sunset'],
  ['Tyre', 'site-tyre.png', 'Discover the underwater beauty of Tyre, where divers can explore rocky reefs, colorful marine life, ancient coastal surroundings, and the clear waters of the Mediterranean Sea.', 'The rocky coast of Tyre with palm trees'],
  ['Batroun', 'site-batroun.png', 'Explore the underwater beauty of Batroun, where divers can discover rocky reefs, colorful marine life, fascinating rock formations, and the clear blue waters of the Mediterranean Sea.', 'Sunset over the rocks of Batroun'],
]

// [name, photo, photo position inside its frame, video that plays on hover]
const marineLife = [
  ['Sea Turtles', 'life-sea-turtles.png', 'center', 'life-sea-turtles.mp4'],
  ['Reef Fish', 'life-reef-fish.png', 'center', 'life-reef-fish.mp4'],
  ['Coral & Reefs', 'life-coral-reefs.png', '50% 90%', 'life-coral-reefs.mp4'],
  ['Wrecks & Ruins', 'life-wrecks-ruins.png', '50% 33%', 'life-wrecks-ruins.mp4'],
]

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A marine life card: shows the photo, and fades into a living underwater video
// when you hover it (computer), focus it (keyboard) or scroll to it (phone).
function AnimalCard({ name, image, position, video, index }) {
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const stopTimer = useRef(null)
  const [playing, setPlaying] = useState(false)

  function play() {
    const clip = videoRef.current
    if (!clip || prefersReducedMotion()) return
    clearTimeout(stopTimer.current)
    clip.play().catch(() => {}) // the photo simply stays if the browser blocks playing
  }

  function stop() {
    const clip = videoRef.current
    if (!clip) return
    setPlaying(false)
    // wait for the fade-out to finish, then pause and rewind for next time
    stopTimer.current = setTimeout(() => { clip.pause(); clip.currentTime = 0 }, 600)
  }

  useEffect(() => {
    const card = cardRef.current
    const clip = videoRef.current
    // start downloading the video shortly before the card comes on screen, so hovering is instant
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      clip.preload = 'auto'
      clip.load()
      preload.disconnect()
    }, { rootMargin: '300px' })
    preload.observe(card)

    // phones and tablets have no hover: play while the card is mostly on screen
    let autoplay
    if (window.matchMedia('(hover: none)').matches) {
      autoplay = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()), { threshold: 0.7 })
      autoplay.observe(card)
    }
    return () => {
      preload.disconnect()
      autoplay?.disconnect()
      clearTimeout(stopTimer.current)
    }
  }, [])

  return (
    <li
      ref={cardRef}
      className="explore-animal"
      data-reveal
      style={{ '--delay': `${index * 65}ms` }}
      tabIndex={0}
      aria-label={`${name}: video preview`}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
    >
      <div className={`explore-animal__photo${playing ? ' is-playing' : ''}`}>
        <img src={asset(image)} alt="" loading="lazy" style={{ objectPosition: position }} />
        <video
          ref={videoRef}
          className="explore-animal__video"
          src={asset(video)}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
        />
        <span className="explore-animal__play" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </span>
      </div>
      <h3>{name}</h3>
    </li>
  )
}

const MAX_DEPTH = 30

// Diver's depth gauge on the side of the screen: 0m at the top of the page, 30m at the bottom
function DepthMeter() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setProgress(scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="explore-depth" aria-hidden="true" style={{ '--depth': progress }}>
      <span className="explore-depth__label">0m</span>
      <div className="explore-depth__track">
        <span className="explore-depth__fill" />
        <span className="explore-depth__diver">{Math.round(progress * MAX_DEPTH)}m</span>
      </div>
      <span className="explore-depth__label">{MAX_DEPTH}m</span>
    </div>
  )
}

function Wave({ name, className = '' }) {
  return <img className={`explore-wave ${className}`} src={asset(`${name}.svg`)} alt="" />
}

export default function Explore() {
  const page = useReveal()

  function showMarineLife() {
    document.getElementById('explore-life').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div className="explore-page" ref={page}>
      <DepthMeter />

      <section className="explore-hero motion-discovery" aria-labelledby="explore-title">
        <img className="explore-hero__image motion-discovery-image" src={asset('explore-hero.png')} alt="" fetchPriority="high" />
        {/* bubbles rising near the turtle (same as the Recycling hero) */}
        <div className="explore-turtle-bubbles" aria-hidden="true" data-reveal>
          {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
        </div>
        <Wave name="header-wave" className="explore-hero__top-wave" />
        <div className="explore-shell explore-hero__copy">
          <p className="explore-hero__eyebrow">Explore the sea</p>
          <h1 id="explore-title">Discover what<br />lives below</h1>
          <p>From Saida to Tyre, explore the dive sites, marine life and best seasons of the Lebanese coast.</p>
          <button type="button" className="explore-hero__button" onClick={showMarineLife}>Meet the Marine Life</button>
        </div>
        <Wave name="hero-wave-aqua" className="explore-hero__aqua-wave" />
        <Wave name="hero-wave-pale" className="explore-hero__pale-wave" />
      </section>

      <DiveExperience />

      <section className="explore-sites" aria-labelledby="explore-sites-title">
        <div className="explore-shell">
          <div data-reveal>
            <p className="explore-eyebrow">Popular place to dive</p>
            <h2 id="explore-sites-title">Dive Sites Along the Coast</h2>
            <p className="explore-intro">Pick a site by location and level. Not sure which one fits you? Ask our team.</p>
          </div>
        </div>
        <div className="explore-sites__band">
          <div className="explore-sites__waves" aria-hidden="true">
            <Wave name="section-wave-a" />
            <Wave name="section-wave-b" />
          </div>
          <ul className="explore-shell explore-sites__cards">
            {sites.map(([name, image, text, alt], index) => (
              <li className="explore-site" key={name} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <div className="explore-site__photo">
                  <img src={asset(image)} alt={alt} loading="lazy" />
                  <img className="explore-site__divider" src={asset('card-wave-divider.svg')} alt="" />
                </div>
                <h3>{name}</h3>
                <p>{text}</p>
                <Link className="explore-site__book" to={`/book?item=boat-trip&site=${name}`}>Book a dive here →</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="explore-life" id="explore-life" aria-labelledby="explore-life-title">
        <div className="explore-shell">
          <div data-reveal>
            <p className="explore-eyebrow">Marine life</p>
            <h2 id="explore-life-title">Who you Might Meet</h2>
            <p className="explore-intro">Sightings depend on the site and the season.</p>
          </div>
          <ul className="explore-life__cards">
            {marineLife.map(([name, image, position, video], index) => (
              <AnimalCard key={name} name={name} image={image} position={position} video={video} index={index} />
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
