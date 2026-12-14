import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import PrepGuide from '../components/PrepGuide.jsx'
import './Courses.css'

const asset = (name) => `${import.meta.env.BASE_URL}courses/${name}`

// [title, text, icon, icon has its own background box]
const features = [
  ['Certified instructors', 'Safety first, every dive', 'icon-instructors.svg', false],
  ['Small groups', 'Personal attention', 'icon-small-groups.svg', true],
  ['Gear available', 'Rent or bring your own', 'icon-gear.svg', true],
]

const courses = [
  { title: 'Discover Scuba', booking: 'discover-scuba', level: 'Beginner', image: 'course-discover-scuba.png', text: 'Try diving with an instructor at your side. No experience needed.', tags: ['Pool + sea', 'No certification'], price: '20$ Per hour' },
  { title: 'Open Water Diver', booking: 'open-water', level: 'Beginner', image: 'course-open-water.png', text: 'Your first certification. Learn the skills to dive independently.', tags: ['Theory + pool + sea', 'No certification'], price: '30$ Per hour' },
  { title: 'Advanced Open Water', booking: 'advanced', level: 'Intermediate', image: 'course-advanced.png', text: 'Go deeper and build confidence with navigation and deep dives.', tags: ['Deep dive', 'Navigation'], price: '20$ Per hour' },
  { title: 'Rescue & Specialties', booking: 'rescue', level: 'Advanced', image: 'course-rescue.png', text: 'Handle emergencies and explore wrecks, night dives and more.', tags: ['Rescue', 'Specialties'], price: '50$ Per hour' },
]

const steps = [
  ['Try it', 'Discover Scuba, your first breath underwater.'],
  ['Get certified', 'Open Water Diver certification.'],
  ['Go further', 'Advanced Open Water and specialties.'],
  ['Lead the way', 'Rescue and beyond.'],
]

// [title, text, icon files, booking page item]
const services = [
  ['Equipment rental', 'Mask, fins, wetsuit and regulator, fitted for you.', ['icon-rental-a.svg', 'icon-rental-b.svg'], 'equipment-rental'],
  ['Tank fills', 'Air and nitrox fills for certified divers.', ['icon-tank.svg'], 'tank-fills'],
  ['Boat trips', 'Guided trips to the best dive sites along the coast.', ['icon-boat.svg'], 'boat-trip'],
  ['Private guides', 'A dedicated guide for photography, families or groups.', ['icon-guide.svg'], 'private-guide'],
]

// Certification levels. depth = maximum depth in meters (the bar is drawn out of 40 m)
const certifications = [
  { level: 'Level 1', title: 'Open Water Diver', depth: 18, age: '10+', time: '3–4 days', needs: 'No experience', text: 'Your first certification. Dive with a buddy anywhere in the world.', link: '/book?item=open-water', action: 'Book this course' },
  { level: 'Level 2', title: 'Advanced Open Water', depth: 30, age: '12+', time: '2 days', needs: 'Open Water Diver', text: 'Deep, navigation and night dives that open up new sites.', link: '/book?item=advanced', action: 'Book this course' },
  { level: 'Level 3', title: 'Rescue Diver', depth: 30, age: '12+', time: '3 days', needs: 'Advanced Open Water', text: 'Learn to prevent and handle problems, for yourself and others.', link: '/book?item=rescue', action: 'Book this course' },
  { level: 'Specialties', title: 'Specialty Diver', depth: 40, age: '12+', time: '1–2 days each', needs: 'Open Water Diver', text: 'Nitrox, deep, wreck, night and underwater photography.', link: '/book?item=rescue', action: 'Book a specialty' },
  { level: 'Professional', title: 'Divemaster', depth: 40, age: '18+', time: '4–6 weeks', needs: 'Rescue Diver + 40 dives', text: 'Your first professional level. Guide divers and assist instructors.', link: '/contact', action: 'Ask our team' },
]

// What every certification includes (small inline icons)
const perks = [
  ['Recognized worldwide', 'Dive with your card in any country.', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z'],
  ['Valid for life', 'Your certification never expires.', 'M4 6.5h16v11H4zM4 10h16M7.5 14h4'],
  ['Digital + printed card', 'Plus a logbook for your first dives.', 'M6 3.5h9l3 3v14H6zM9 10h6M9 14h6M9 18h3'],
  ['Max 4 students', 'Per instructor, in every course.', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 20c.6-3.3 2.6-5 5.5-5s4.9 1.7 5.5 5M13.2 15.4c.9-.3 1.8-.4 2.8-.4 2.9 0 4.9 1.7 5.5 5'],
]

function Wave({ name, className = '' }) {
  return <img className={`courses-wave ${className}`} src={asset(`${name}.svg`)} alt="" />
}

export default function Courses() {
  const page = useReveal()
  const { hash } = useLocation()
  const [guideOpen, setGuideOpen] = useState(false)

  // Links like /courses#certifications (e.g. from the Home page) scroll straight to that section
  useEffect(() => {
    if (!hash) return
    if (hash === '#prep-guide') return setGuideOpen(true) // /courses#prep-guide opens the guide
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const timer = setTimeout(() => target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 150)
    return () => clearTimeout(timer)
  }, [hash])

  function showCourses() {
    document.getElementById('courses-list').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div className="courses-page" ref={page}>
      <section className="courses-hero motion-discovery" aria-labelledby="courses-title">
        <img className="courses-hero__image motion-discovery-image" src={asset('courses-hero.png')} alt="" fetchPriority="high" />
        <Wave name="header-wave" className="courses-hero__top-wave" />
        <div className="courses-shell courses-hero__copy">
          <p className="courses-hero__eyebrow">Courses &amp; services</p>
          <h1 id="courses-title">Find Your Course &amp; Services<br />Discover a New World</h1>
          <p>From your very first breath underwater to advanced certifications, choose the path that fits you, and we handle the rest.</p>
          <button type="button" className="courses-hero__button" onClick={showCourses}>Explore our Courses</button>
        </div>
        <Wave name="hero-wave-aqua" className="courses-hero__aqua-wave" />
        <Wave name="hero-wave-pale" className="courses-hero__pale-wave" />
      </section>

      <section className="courses-why" aria-labelledby="courses-why-title">
        <img className="courses-why__decoration" src={asset('side-decoration.svg')} alt="" />
        <div className="courses-shell">
          <div data-reveal>
            <p className="courses-eyebrow">The difference</p>
            <h2 id="courses-why-title">Why Choose us?</h2>
            <p className="courses-intro">Discover safe, comfortable, and unforgettable diving experiences with us.</p>
          </div>
          <ul className="courses-why__bar" data-reveal>
            {features.map(([title, text, icon, ownBox]) => (
              <li key={title}>
                {ownBox
                  ? <img className="courses-why__icon" src={asset(icon)} alt="" />
                  : <span className="courses-icon-box" aria-hidden="true"><img src={asset(icon)} width="26" height="26" alt="" /></span>}
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="courses-list" id="courses-list" aria-labelledby="courses-list-title">
        <div className="courses-shell">
          <div data-reveal>
            <p className="courses-eyebrow">Our courses</p>
            <h2 id="courses-list-title">Find the Right Course for You</h2>
            <p className="courses-intro">Filter by experience level. Every course ends with a clear next step.</p>
          </div>
          <ul className="courses-grid">
            {courses.map((course, index) => (
              <li className="courses-card" key={course.title} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <div className="courses-card__photo">
                  <img src={asset(course.image)} alt="" loading="lazy" />
                  <span className="courses-card__level">{course.level}</span>
                </div>
                <div className="courses-card__body">
                  <h3>{course.title}</h3>
                  <p>{course.text}</p>
                  <ul className="courses-card__tags">
                    {course.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                  <div className="courses-card__footer">
                    <span>{course.price}</span>
                    <Link className="courses-book" to={`/book?item=${course.booking}`}>Book</Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="courses-journey" aria-labelledby="courses-journey-title">
        <div className="courses-shell">
          <div data-reveal>
            <p className="courses-eyebrow">Your journey</p>
            <h2 id="courses-journey-title">From Beginner to Beyond</h2>
            <p className="courses-intro">Four steps. Start wherever you are today.</p>
          </div>
          <ol className="courses-steps">
            {steps.map(([title, text], index) => (
              <li key={title} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <img src={asset(index === 0 ? 'step-line-orange.svg' : 'step-line.svg')} alt="" />
                <p className="courses-steps__number">Step {index + 1}</p>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>

          {/* Diver's Prep Guide pop-up */}
          <div className="courses-prep" data-reveal>
            <span className="courses-prep__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M3 9.5C3 8.1 4.1 7 5.5 7h13C19.9 7 21 8.1 21 9.5v2c0 1.9-1.6 3.5-3.5 3.5h-2.4l-1.6-2.4a1.8 1.8 0 0 0-3 0L8.9 15H6.5C4.6 15 3 13.4 3 11.5z" /></svg>
            </span>
            <div>
              <h3>New to diving? Get ready before your first dive.</h3>
              <p>Learn your gear, the buddy check, what to bring and the golden rules underwater.</p>
            </div>
            <button type="button" className="courses-prep__button" onClick={() => setGuideOpen(true)}>Open the Diver’s Prep Guide</button>
          </div>
        </div>
      </section>

      <section className="courses-certs" id="certifications" aria-labelledby="courses-certs-title">
        <div className="courses-shell">
          <div data-reveal>
            <p className="courses-eyebrow">Certifications</p>
            <h2 id="courses-certs-title">Learn. Dive. Get Certified.</h2>
            <p className="courses-intro courses-intro--wide">Every level takes you deeper. Each certification is recognized worldwide and stays valid for life.</p>
          </div>

          <ol className="courses-certs__list">
            {certifications.map((cert, index) => (
              <li className="courses-cert" key={cert.title} data-reveal style={{ '--delay': `${index * 70}ms`, '--depth': cert.depth / 40, '--slice': `${index * 25}%` }}>
                {/* sea top: the 5 cards together show one continuous underwater view */}
                <div className="courses-cert__sea" style={{ backgroundImage: `url(${asset('cert-sea.jpg')})` }}>
                  <p className="courses-cert__level">{cert.level}</p>
                  <h3>{cert.title}</h3>
                  <div className="courses-cert__gauge" aria-label={`Maximum depth ${cert.depth} meters`}>
                    <span className="courses-cert__bar"><span /></span>
                    <strong>{cert.depth} m</strong>
                  </div>
                  <svg className="courses-cert__wave" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 14c20-9 40-9 60 0s40 9 60 0 40-9 60 0 40 9 60 0v10H0z" />
                  </svg>
                </div>
                <dl className="courses-cert__facts">
                  <div><dt>Min. age</dt><dd>{cert.age}</dd></div>
                  <div><dt>Duration</dt><dd>{cert.time}</dd></div>
                  <div><dt>You need</dt><dd>{cert.needs}</dd></div>
                </dl>
                <p className="courses-cert__text">{cert.text}</p>
                <Link className="courses-cert__link" to={cert.link}>{cert.action} →</Link>
              </li>
            ))}
          </ol>

          <ul className="courses-certs__perks" data-reveal>
            {perks.map(([title, text, icon]) => (
              <li key={title}>
                <span className="courses-icon-box" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d={icon} /></svg>
                </span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="courses-services" aria-labelledby="courses-services-title">
        <div className="courses-shell">
          <div data-reveal>
            <p className="courses-eyebrow">Our services</p>
            <h2 id="courses-services-title">Everything for the Dive, in One Place</h2>
            <p className="courses-intro courses-intro--wide">Already certified? Book the extras that make your day on the water easy.</p>
          </div>
          <ul className="courses-grid">
            {services.map(([title, text, icons, booking], index) => (
              <li className="courses-service" key={title} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <span className={`courses-icon-box${icons.length > 1 ? ' courses-icon-box--rental' : ''}`} aria-hidden="true">
                  {icons.map((icon) => <img src={asset(icon)} alt="" key={icon} />)}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link className="courses-book" to={`/book?item=${booking}`}>Book</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Same booking banner as the Recycling and About pages */}
      <section className="courses-booking" aria-labelledby="courses-booking-title">
        <div className="courses-shell courses-booking__card motion-booking" data-reveal>
          <img className="courses-booking__image motion-booking-image" src={asset('booking-reef.png')} alt="" loading="lazy" />
          <img className="courses-booking__icon" src={asset('calendar.svg')} width="62" height="61" alt="" />
          <div className="courses-booking__copy">
            <p className="courses-eyebrow">Ready for your next adventure?</p>
            <h2 id="courses-booking-title">Book Your Dive Experience</h2>
            <p>Choose your date, customize your trip, and let's explore the sea together.</p>
          </div>
          <Link className="courses-booking__link" to="/book">Book Now</Link>
        </div>
      </section>

      <PrepGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  )
}
