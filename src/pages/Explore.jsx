import { useEffect, useState } from 'react'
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

// [name, image, image position inside its frame, hover movement]
const marineLife = [
  ['Sea Turtles', 'life-sea-turtles.png', 'center', 'swim'],
  ['Reef Fish', 'life-reef-fish.png', 'center', 'dart'],
  ['Coral & Reefs', 'life-coral-reefs.png', '50% 90%', 'sway'],
  ['Wrecks & Ruins', 'life-wrecks-ruins.png', '50% 33%', 'rock'],
]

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
    document.getElementById('explore-life').scrollIntoView({ behavior: 'smooth' })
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
            {marineLife.map(([name, image, position, movement], index) => (
              <li className={`explore-animal explore-animal--${movement}`} key={name} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <div className="explore-animal__photo">
                  <img src={asset(image)} alt="" loading="lazy" style={{ objectPosition: position }} />
                </div>
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
