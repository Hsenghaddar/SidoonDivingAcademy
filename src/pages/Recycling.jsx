import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import OceanCleanup from './recycling/OceanCleanup.jsx'
import './Recycling.css'

const asset = (name) => `${import.meta.env.BASE_URL}recycling/${name}`

const benefits = [
  ['Protects marine life', 'Less plastic means fewer animals harmed.', ['marine-life-icon.svg']],
  ['Keeps dive sites clear', 'Cleaner water and healthier reefs to explore.', ['clear-dive-site-icon.svg']],
  ['Builds a community', 'Divers, locals and visitors working together.',
    ['community-person-left.svg', 'community-person-right.svg', 'community-people-base.svg']],
]

const steps = [
  ['Collect', 'Gather plastic bottles, bags and packaging after your dive or day at the beach.'],
  ['Sort', 'Separate plastic, glass and metal. Rinse anything with food or drink residue.'],
  ['Drop off', 'Bring it to our center at Saida and we make sure it gets recycled.'],
]

const impact = [
  ['+1.5T', 'Liters of Cleaner Water'],
  ['+50K', 'Pieces of Waste Collected'],
  ['+10K', 'People Educated'],
]

function Wave({ name, className = '' }) {
  return <img className={`recycling-wave ${className}`} src={asset(`${name}.svg`)} alt="" />
}

export default function Recycling() {
  const page = useReveal()
  return (
    <div className="recycling-page" ref={page}>
      <section className="recycling-hero motion-discovery" aria-labelledby="recycling-title">
        <img className="recycling-hero__image motion-discovery-image" src={asset('turtle-recycling-hero.png')} alt="" fetchPriority="high" />
        <div className="recycling-turtle-bubbles" aria-hidden="true" data-reveal>
          {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
        </div>
        <Wave name="header-wave" className="recycling-hero__top-wave" />
        <div className="recycling-shell recycling-hero__copy">
          <p className="recycling-hero__eyebrow">Protecting the sea we dive in</p>
          <h1 id="recycling-title">Dive in<br />Clean up.</h1>
          <p>Every piece of plastic we keep out of the water is a turtle, a fish and a reef we protect. Learn how you can help.</p>
        </div>
        <Wave name="hero-wave-aqua" className="recycling-hero__aqua-wave" />
        <Wave name="hero-wave-pale" className="recycling-hero__pale-wave" />
      </section>

      <section className="recycling-ocean" aria-labelledby="recycling-ocean-title">
        <Wave name="intro-wave" className="recycling-ocean__wave" />
        <div className="recycling-shell">
          <img className="recycling-ocean__fish" src={asset('fish-school.svg')} alt="" />
          <div className="recycling-ocean__intro">
            <div data-reveal>
              <p className="recycling-eyebrow">Cleaner ocean</p>
              <h2 id="recycling-ocean-title">The Ocean is not a Bin</h2>
              <p className="recycling-ocean__summary">Plastic breaks into tiny pieces that marine life mistakes for food. Recycling at the source is the simplest way to stop it reaching the water.</p>
              <ul className="recycling-benefits">
                {benefits.map(([title, description, icons], index) => (
                  <li key={title} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                    <span className={`recycling-benefits__icon${icons.length > 1 ? ' recycling-benefits__icon--people' : ''}`} aria-hidden="true">
                      {icons.map((icon) => <img src={asset(icon)} alt="" key={icon} />)}
                    </span>
                    <div><h3>{title}</h3><p>{description}</p></div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="recycling-ocean__art" data-reveal>
              <img className="recycling-ocean__photo" src={asset('litter-beneath-the-surface.png')}
                alt="Discarded plastic rings and other litter drifting underwater" loading="lazy" />
              <div className="recycling-ocean__bubbles" aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
              </div>
            </div>
          </div>
          <OceanCleanup />
        </div>
      </section>

      <section className="recycling-steps" aria-labelledby="recycling-steps-title">
        <img className="recycling-steps__water" src={asset('recycling-steps-water.png')} alt="" loading="lazy" />
        <Wave name="steps-wave-top" className="recycling-steps__top-wave" />
        <div className="recycling-shell">
          <p className="recycling-eyebrow" data-reveal>How to recycle</p>
          <h2 id="recycling-steps-title" data-reveal>Three simple steps</h2>
          <p className="recycling-steps__intro" data-reveal>It takes a few minutes and makes a real difference.</p>
          <ol className="recycling-card-grid recycling-steps__cards">
            {steps.map(([title, description], index) => (
              <li key={title} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <h3><span className="recycling-steps__number" aria-hidden="true">{index + 1}</span>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
        <Wave name="steps-wave-bottom" className="recycling-steps__bottom-wave" />
      </section>

      <section className="recycling-impact" aria-labelledby="recycling-impact-title">
        <div className="recycling-shell">
          <p className="recycling-eyebrow" data-reveal>Our impacts so far</p>
          <h2 id="recycling-impact-title" data-reveal>Together, We are Making a Difference</h2>
          <dl className="recycling-card-grid recycling-impact__cards">
            {impact.map(([number, label], index) => (
              <div key={label} data-reveal style={{ '--delay': `${index * 65}ms` }}><dt>{label}</dt><dd>{number}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="recycling-booking" aria-labelledby="recycling-booking-title">
        <div className="recycling-shell recycling-booking__card motion-booking" data-reveal>
          <img className="recycling-booking__image motion-booking-image" src={asset('booking-reef.png')} alt="" loading="lazy" />
          <img className="recycling-booking__icon" src={asset('calendar.svg')} width="62" height="61" alt="" />
          <div className="recycling-booking__copy">
            <p className="recycling-eyebrow">Ready for your next adventure?</p>
            <h2 id="recycling-booking-title">Book Your Dive Experience</h2>
            <p>Choose your date, customize your trip, and let's explore the sea together.</p>
          </div>
          <Link className="recycling-booking__link" to="/book">Book Now</Link>
        </div>
        <div className="recycling-booking__waves">
          <Wave name="footer-wave-aqua" />
          <Wave name="footer-wave-pale" />
        </div>
      </section>
    </div>
  )
}
