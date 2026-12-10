import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import './Home.css'

const asset = (file) => `${import.meta.env.BASE_URL}home/${file}`

const benefits = [
  ['icon-mask.svg', 64.33, 31.33, 'Learn to Dive', 'From beginner to pro, we guide every step of the way.'],
  ['icon-fish.svg', 40, 40, 'Explore Marine Life', 'Discover the beauty beneath the surface in Sidon’s waters.'],
  ['icon-shield.svg', 30, 36.67, 'Dive Safely', 'Professional training with recognized standards.'],
  ['icon-waves.svg', 40, 40, 'Unforgettable Experiences', 'Diving trips, unique sites, and a supportive community.'],
]

const courses = [
  ['course-beginner.png', 'Beginner Courses', 'Start your diving journey with confidence.', 183],
  ['course-advanced.png', 'Advanced Courses', 'Take your skills deeper and become a more confident diver.', 247],
  ['silver-fish.png', 'Specialty Courses', 'Master new diving skills and explore underwater environments.', 192],
  ['course-guided.png', 'Guided Dives', 'Explore incredible dive sites with experienced local professionals.', 183],
]

const stats = [
  ['stat-diving.png', 48, '50+', 'Certified Divers', true],
  ['stat-fish.svg', 45, '10+', 'Dive Sites in Lebanon', true],
  ['stat-coral.png', 40, '70+', 'Marine Species', false],
  ['stat-trophy.svg', 45, '20+', 'Certifications', true],
]

const reviews = [
  ['avatar-1.png', 'Lea K.', 'Open Water Diver', 'Amazing experience! The instructors were professional, friendly, and truly passionate about the sea.'],
  ['avatar-2.png', 'Omar S.', 'Advanced Diver', 'The instructors made every dive feel safe and exciting. Their guidance, and passion made the entire experience unforgettable.'],
  ['avatar-3.png', 'Rayan A.', 'Speciality Diver', 'Diving here changed the way I see the sea. Every dive was exciting, so organized, and filled with unforgettable moments.'],
  ['avatar-4.png', 'Maya R.', 'Speciality Diver', 'An amazing experience! The instructors were professional and made me feel safe from the very beginning.'],
]

const previews = [
  ['OUR STORY', 'A Story Rooted in the Sea', 'Born from a love for the ocean, Sidon Diving Academy brings people closer to the underwater world through exploration, guidance, and unforgettable experiences.', 'Discover Our Story', '/about'],
  ['CERTIFICATIONS', 'Learn. Dive. Get Certified.', 'Take your skills to the next level. Explore certification pathways and build the confidence to enjoy new underwater adventures.', 'Explore Certifications', '/courses'],
]

function Destination({ number, place, className, children }) {
  return (
    <div className={`home-dest ${className}`}>
      <p className="home-dest__number">
        {number}
        <img src={asset('line.svg')} width="49" height="3" alt="" />
      </p>
      <p className="home-dest__text">{children}</p>
      <Link className="home-dest__link" to="/explore">
        <span className="home-dest__circle">
          <img src={asset('arrow.svg')} width="19" height="15" alt="" />
        </span>
        Explore {place}
      </Link>
    </div>
  )
}

export default function Home() {
  const page = useReveal()

  return (
    <div className="home-page" ref={page}>
      <section className="home-hero" aria-labelledby="home-places-title">
        <h1 className="home-hero__sr">Sidon Diving Academy</h1>
        <p className="home-hero__tagline">Where every destination tells a story.</p>
        <Link className="home-hero__button" to="/explore">EXPLORE OUR WEBSITES</Link>
        <h2 id="home-places-title" className="home-hero__title">Popular Places To Dive In</h2>

        <div className="home-hero__places">
          <Destination number="01" place="Saida" className="home-dest--saida">
            Wrecks, reefs, and vibrant <br />marine life in a historic settings.
          </Destination>
          <Destination number="02" place="Tyre" className="home-dest--tyre">
            Crystal clear waters, <br />rich biodiversity and <br />ancient ruins.
          </Destination>
          <Link className="home-hero__more" to="/explore">
            MORE DESTINATIONS
            <span className="home-hero__more-circle">
              <img src={asset('arrow-down.svg')} width="17" height="15" alt="" />
            </span>
          </Link>
        </div>

        <img className="home-hero__wave" src={asset('wave-benefits.svg')} width="1440" height="96" alt="" />
      </section>

      <section className="home-benefits" aria-labelledby="home-benefits-title">
        <div className="home-benefits__inner">
          <div className="home-benefits__intro" data-reveal>
            <h2 id="home-benefits-title">Your Dive, Your Way</h2>
            <p>Learn, explore, and dive with confidence. Customize your booking to create an underwater experience that suits you.</p>
            <Link className="home-button home-button--small" to="/book">Customize Your Dive&nbsp;&nbsp;→</Link>
          </div>
          <ul className="home-benefits__list">
            {benefits.map(([icon, width, height, title, text], index) => (
              <li key={title} data-reveal style={{ '--delay': `${index * 100}ms` }}>
                <span className="home-benefits__icon">
                  <img src={asset(icon)} width={width} height={height} alt="" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-courses" aria-labelledby="home-courses-title">
        <img className="home-courses__wave" src={asset('wave-courses.svg')} width="1440" height="58" alt="" />
        <div className="home-courses__inner">
          <div data-reveal>
            <p className="home-eyebrow home-eyebrow--small">COURSES &amp; SERVICES</p>
            <h2 id="home-courses-title">Find the Right Course for You</h2>
          </div>
          <ul className="home-courses__list">
            {courses.map(([image, title, text, width], index) => (
              <li key={title} data-reveal style={{ '--delay': `${index * 110}ms` }}>
                <Link className="home-course" to="/courses">
                  <span className="home-course__photo">
                    <img src={asset(image)} width="1536" height="1024" alt="" loading="lazy" />
                  </span>
                  <h3>{title}</h3>
                  <p style={{ '--text-width': `${width}px` }}>{text}</p>
                  <span className="home-course__arrow" aria-hidden="true">
                    <svg viewBox="0 0 14 12" width="14" height="12"><path d="M1 6h11M7.5 1.5 12 6l-4.5 4.5" /></svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-explore" aria-labelledby="home-explore-title">
        <img className="home-explore__photo" src={asset('turtle.png')} width="1774" height="887" alt="" loading="lazy" />
        <div className="home-explore__tint" />
        <img className="home-explore__wave" src={asset('wave-explore.svg')} width="1469" height="91" alt="" />
        <div className="home-explore__copy" data-reveal>
          <p className="home-eyebrow">EXPLORE THE SEA</p>
          <h2 id="home-explore-title">Discover Sidon’s<br />Underwater Beauty</h2>
          <p className="home-explore__text">From historic wrecks to vibrant reefs, explore unique dive sites and discover the incredible marine life beneath Sidon’s waters.</p>
          <Link className="home-button" to="/explore">Explore Dive Sites</Link>
        </div>
      </section>

      <section className="home-stats" aria-labelledby="home-stats-title">
        <img className="home-stats__wave-top" src={asset('wave-stats.svg')} width="1440" height="125" alt="" />
        <img className="home-stats__wave-bottom" src={asset('wave-stats-bottom.svg')} width="1440" height="91" alt="" />
        <div className="home-stats__inner">
          <div className="home-stats__intro" data-reveal>
            <h2 id="home-stats-title">Our Impact in Numbers</h2>
            <p>The people, places, and achievements behind our passion for diving. Explore what makes our underwater community special.</p>
          </div>
          <ul className="home-stats__list">
            {stats.map(([icon, size, number, label, flip], index) => (
              <li key={label} data-reveal style={{ '--delay': `${index * 100}ms` }}>
                <span className="home-stats__icon">
                  <img className={flip ? 'is-flipped' : ''} src={asset(icon)} width={size} height={size} alt="" />
                </span>
                <strong>{number}</strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-why" aria-labelledby="home-why-title">
        <img className="home-why__wave" src={asset('wave-testimonials.svg')} width="1490" height="90" alt="" />
        <div className="home-why__copy" data-reveal>
          <p className="home-eyebrow">WHY CHOOSE US</p>
          <h2 id="home-why-title">More Than a Dive School</h2>
          <p className="home-why__text">We are a community of ocean lovers dedicated to diving education, safety, exploration, and the preservation of our marine environment.</p>
          <Link className="home-button home-button--why" to="/about">Learn More About Us</Link>
        </div>
        <div className="home-why__art">
          <img className="home-why__coral motion-coral" src={asset('coral.png')} width="512" height="512" alt="" loading="lazy" />
          <p className="home-why__motto" aria-hidden="true"><span>Dive</span><span>Explore</span><span>Protect</span></p>
          <span className="home-why__curl" aria-hidden="true">↷</span>
          <div className="home-why__photo home-why__photo--castle" data-reveal>
            <img src={asset('castle.png')} width="1536" height="1024" alt="The Sidon Sea Castle by the Mediterranean" loading="lazy" />
          </div>
          <div className="home-why__photo home-why__photo--reef" data-reveal style={{ '--delay': '150ms' }}>
            <img src={asset('reef-diver.png')} width="1536" height="1024" alt="A scuba diver over a vibrant coral reef" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="home-reviews" aria-labelledby="home-reviews-title">
        <img className="home-reviews__photo" src={asset('silver-fish.png')} width="1536" height="1024" alt="" loading="lazy" />
        <div className="home-reviews__inner">
          <div data-reveal>
            <p className="home-eyebrow">WHAT OUR DIVERS SAY</p>
            <h2 id="home-reviews-title">Real People, Real Experiences</h2>
          </div>
          <ul className="home-reviews__list">
            {reviews.map(([avatar, name, role, quote], index) => (
              <li key={name} data-reveal style={{ '--delay': `${index * 110}ms` }}>
                <blockquote>“{quote}”</blockquote>
                <img className="home-reviews__stars" src={asset('stars.svg')} width="90" height="18" alt="5 out of 5 stars" />
                <div className="home-reviews__person">
                  <img src={asset(avatar)} width="46" height="46" alt="" loading="lazy" />
                  <p><strong>{name}</strong><span>{role}</span></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-story" aria-labelledby="home-story-title">
        <div className="home-story__inner">
          <div data-reveal>
            <p className="home-story__eyebrow">GET TO KNOW US</p>
            <h2 id="home-story-title">Our Story. Your Next Milestone.</h2>
            <p className="home-story__intro">Discover the passion behind every dive and the learning journey that takes you further.</p>
          </div>
          <div className="home-story__cards">
            {previews.map(([label, title, text, link, to], index) => (
              <article key={label} className="home-story__card" data-reveal style={{ '--delay': `${index * 130}ms` }}>
                <p className="home-story__label">{label}</p>
                <h3>{title}</h3>
                <p className="home-story__text">{text}</p>
                <Link to={to}>{link}&nbsp;&nbsp;<span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-booking" aria-labelledby="home-booking-title">
        <div className="home-booking__card motion-booking" data-reveal>
          <img className="home-booking__photo motion-booking-image" src={asset('booking.png')} width="1920" height="819" alt="" loading="lazy" />
          <img className="home-booking__icon" src={asset('calendar.svg')} width="62" height="61" alt="" />
          <div className="home-booking__copy">
            <p className="home-eyebrow">READY FOR YOUR NEXT ADVENTURE?</p>
            <h2 id="home-booking-title">Book Your Dive Experience</h2>
            <p className="home-booking__text">Choose your date, customize your trip, and let’s explore the sea together.</p>
          </div>
          <Link className="home-button home-booking__button" to="/book">Book Now</Link>
        </div>
      </section>
    </div>
  )
}
