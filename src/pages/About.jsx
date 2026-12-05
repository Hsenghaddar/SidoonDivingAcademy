import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './About.css'

const asset = (file) => `${import.meta.env.BASE_URL}about/${file}`

const statistics = [
  ['50+', 'Certified Divers'],
  ['10+', 'Dive Sites in Lebanon'],
  ['70+', 'Marine Species'],
  ['20+', 'Certifications'],
]

const values = [
  ['Dive with confidence', 'Thoughtful guidance, strong foundations, and a safety-first mindset help you feel at home beneath the surface.'],
  ['Explore with curiosity', 'From historic wrecks to vibrant reefs, every dive is an invitation to see the Mediterranean differently.'],
  ['Protect what you love', 'Respect for marine life and care for our underwater environment are part of every diving journey.'],
]

const community = [
  ['Your first underwater breath', 'A welcoming start to a whole new world.', 'your-first-underwater-breath.png', 'Two divers practicing together underwater'],
  ['Your next discovery', 'Build your confidence. Expand your horizons.', 'your-next-discovery.png', 'A diver exploring a submerged wreck'],
  ['Experiences worth sharing', 'Discover remarkable places, together.', 'experiences-worth-sharing.png', 'Divers swimming together above a reef'],
]

function Wave({ file, height }) {
  return <img className="about-wave" src={asset(file)} width="1440" height={height} alt="" />
}

export default function About() {
  const page = useRef(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('about-enter')
        observer.unobserve(target)
      }
    }, { threshold: 0.12 })

    page.current.querySelectorAll('[data-about-reveal]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="about-page" ref={page}>
      <section className="about-hero" aria-labelledby="about-title">
        <img className="about-hero__image" src={asset('underwater-hero.png')} alt="" fetchPriority="high" />
        <div className="about-shell about-hero__content">
          <nav className="about-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">About us</span>
          </nav>
          <p className="about-eyebrow">About the academy</p>
          <h1 id="about-title">More than diving.<br />A deeper connection.</h1>
          <p className="about-hero__description">To the sea. To each other. To a world worth protecting.<br />Get to know Sidon Diving Academy.</p>
          <p className="about-hero__motto">Dive • Explore • Protect</p>
        </div>
        <Wave file="wave-hero.svg" height="70" />
      </section>

      <section className="about-story about-shell" aria-labelledby="about-story-title">
        <div className="about-copy" data-about-reveal>
          <p className="about-eyebrow">Our story</p>
          <h2 id="about-story-title">Rooted in Sidon.<br />Inspired by the sea.</h2>
          <p className="about-story__lead">We are a community of ocean lovers dedicated to diving education, safety, exploration, and the preservation of our marine environment.</p>
          <p>At Sidon Diving Academy, diving is more than a skill. It’s a way to discover the extraordinary world beneath the surface and share it with others.</p>
          <p>From your first underwater breath to a new dive site, we help you build confidence, curiosity, and a lasting respect for the Mediterranean.</p>
        </div>
        <figure className="about-story__gallery" data-about-reveal>
          <img className="about-story__reef" src={asset('diver-exploring-a-reef.png')} alt="A scuba diver swimming over a coral reef" loading="lazy" />
          <img className="about-story__sidon" src={asset('our-home-in-sidon.png')} alt="Sidon’s historic sea castle on the Mediterranean" loading="lazy" />
          <figcaption><strong>Our home. Your next discovery.</strong><span>Sidon, Lebanon</span></figcaption>
        </figure>
      </section>

      <Wave file="wave-statistics.svg" height="65" />
      <section className="about-stats" aria-label="Academy and diving statistics">
        <dl className="about-shell about-stats__grid" data-about-reveal>
          {statistics.map(([number, label]) => (
            <div key={label}><dt>{label}</dt><dd>{number}</dd></div>
          ))}
        </dl>
        <Wave file="wave-values-start.svg" height="55" />
      </section>

      <section className="about-values" aria-labelledby="about-values-title">
        <div className="about-shell" data-about-reveal>
          <p className="about-eyebrow">What guides us</p>
          <h2 id="about-values-title">Dive. Explore. Protect.</h2>
          <ol className="about-card-grid about-values__list">
            {values.map(([title, description], index) => (
              <li key={title}>
                <span className="about-values__number" aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
        <Wave file="wave-values-end.svg" height="60" />
      </section>

      <section className="about-community about-shell" aria-labelledby="about-community-title">
        <div className="about-copy" data-about-reveal>
          <p className="about-eyebrow">A community beneath the surface</p>
          <h2 id="about-community-title">There’s a place for you here.</h2>
          <p>Wherever you are in your diving journey, share the experience with people who love the sea.</p>
        </div>
        <ul className="about-card-grid about-community__list" data-about-reveal>
          {community.map(([title, description, image, alt]) => (
            <li key={title}>
              <div className="about-community__photo"><img src={asset(image)} alt={alt} loading="lazy" /></div>
              <div className="about-community__caption"><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-responsibility about-shell" aria-labelledby="about-responsibility-title">
        <img src={asset('underwater-hero.png')} alt="A sea turtle swimming above a Mediterranean reef" loading="lazy" data-about-reveal />
        <div className="about-copy" data-about-reveal>
          <p className="about-eyebrow">Our shared responsibility</p>
          <h2 id="about-responsibility-title">The sea gives us so much.<br />Let’s give something back.</h2>
          <p>We believe every diver can be an ocean advocate. By learning about marine life, diving mindfully, and leaving no trace, we can help preserve the places we love to explore.</p>
          <p className="about-responsibility__motto">Take only memories. Leave only bubbles.</p>
        </div>
      </section>

      <Wave file="wave-booking.svg" height="71" />
      <section className="about-booking" aria-labelledby="about-booking-title">
        <div className="about-shell about-booking__card" data-about-reveal>
          <img className="about-booking__image" src={asset('booking-reef.png')} alt="" loading="lazy" />
          <img className="about-booking__icon" src={asset('calendar-days.svg')} width="62" height="61" alt="" />
          <div className="about-booking__copy">
            <p className="about-eyebrow">Ready for your next adventure?</p>
            <h2 id="about-booking-title">Book Your Dive Experience</h2>
            <p>Choose your date, customize your trip, and let's explore the sea together.</p>
          </div>
          <Link className="about-booking__link" to="/book">Book Now</Link>
        </div>
      </section>
    </div>
  )
}
