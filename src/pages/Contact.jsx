import { useState } from 'react'
import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import './Contact.css'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

const reasons = [
  ['icon-mask.svg', 'Your first dive', 'Not sure where to begin? Ask us about beginner-friendly experiences.'],
  ['icon-compass.svg', 'Your next adventure', 'Explore courses, guided dives, and equipment options.'],
  ['icon-group.svg', 'Your group, your way', 'Planning a dive with friends? Let’s create an experience together.'],
]

const interests = [
  'Try dive',
  'Beginner course',
  'Advanced course',
  'Guided dive',
  'Equipment',
  'Private or group experience',
  'Something else',
]

const questions = [
  ['Do I need diving experience?', 'Not at all. Ask us about beginner courses and try-dive experiences designed to help you feel comfortable in the water.'],
  ['What should I bring for my dive?', 'Swimwear, a towel, sun protection, and your sense of adventure. We’ll confirm any course-specific requirements before your visit.'],
  ['Can I arrange a private or group experience?', 'Tell us your group size, preferred dates, and experience levels. We’ll help you explore the options for your group.'],
]

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', interest: '', message: '' }

function Wave({ file, height }) {
  return <img className="contact-wave" src={asset(`contact/${file}`)} width="1440" height={height} alt="" />
}

function Field({ label, id, children }) {
  return (
    <div className="contact-field">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

function ContactForm() {
  const [form, setForm] = useState(emptyForm)
  const [sentTo, setSentTo] = useState('')

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSentTo('')
  }

  function submit(event) {
    event.preventDefault()
    setSentTo(form.firstName.trim())
    setForm(emptyForm)
  }

  return (
    <form className="contact-form" onSubmit={submit} data-reveal style={{ '--delay': '150ms' }}>
      <h2 id="contact-form-title">Send us a message</h2>
      <p className="contact-form__intro">Share a few details and we’ll help you plan your dive.</p>

      <div className="contact-form__grid">
        <Field label="First name *" id="contact-first-name">
          <input id="contact-first-name" name="firstName" placeholder="Your first name" autoComplete="given-name"
            required value={form.firstName} onChange={update} />
        </Field>
        <Field label="Last name *" id="contact-last-name">
          <input id="contact-last-name" name="lastName" placeholder="Your last name" autoComplete="family-name"
            required value={form.lastName} onChange={update} />
        </Field>
        <Field label="Email address *" id="contact-email">
          <input id="contact-email" name="email" type="email" placeholder="you@example.com" autoComplete="email"
            required value={form.email} onChange={update} />
        </Field>
        <Field label="Phone number (optional)" id="contact-phone">
          <input id="contact-phone" name="phone" type="tel" placeholder="Include country code" autoComplete="tel"
            value={form.phone} onChange={update} />
        </Field>
        <div className="contact-field contact-field--wide">
          <label htmlFor="contact-interest">I’m interested in *</label>
          <select id="contact-interest" name="interest" required value={form.interest} onChange={update}
            className={form.interest ? '' : 'is-placeholder'}>
            <option value="" disabled>Choose a course or experience</option>
            {interests.map((interest) => <option key={interest}>{interest}</option>)}
          </select>
        </div>
        <div className="contact-field contact-field--wide">
          <label htmlFor="contact-message">Your message *</label>
          <textarea id="contact-message" name="message" rows="3" required value={form.message} onChange={update}
            placeholder="Tell us about your diving experience and what you’d like to explore…" />
        </div>
      </div>

      <div className="contact-form__footer">
        <p>* Required fields</p>
        <button type="submit">Send message  →</button>
      </div>
      <p className="contact-form__status" role="status">
        {sentTo && `Thanks, ${sentTo}! We’ll get back to you soon.`}
      </p>
    </form>
  )
}

export default function Contact() {
  const page = useReveal()

  return (
    <div className="contact-page" ref={page}>
      <section className="contact-hero" aria-labelledby="contact-title">
        <img className="contact-hero__photo" src={asset('contact/hero.png')} alt="" />
        <div className="contact-hero__tint" />
        <div className="contact-shell contact-hero__copy">
          <p className="contact-hero__crumbs"><Link to="/">Home</Link>  /  Contact us</p>
          <p className="contact-eyebrow">CONTACT US</p>
          <h1 id="contact-title">Let’s talk about<br />your next dive.</h1>
          <p className="contact-hero__text">A question, a first dive, or a new adventure.{' '}<br />Your underwater journey starts with a conversation.</p>
          <p className="contact-hero__motto">DIVE • EXPLORE • PROTECT</p>
        </div>
        <Wave file="wave-1.svg" height="70" />
      </section>

      <section className="contact-help" aria-labelledby="contact-form-title">
        <div className="contact-shell contact-help__grid">
          <div className="contact-help__intro" data-reveal>
            <p className="contact-eyebrow contact-eyebrow--dark">WE’RE HERE TO HELP</p>
            <h2>Every great dive<br />starts here.</h2>
            <p className="contact-help__lead">Tell us what you have in mind. Whether you’re new to diving or ready to explore more, we’ll help you find your next step.</p>
            <ul className="contact-reasons">
              {reasons.map(([icon, title, text], index) => (
                <li key={title} data-reveal style={{ '--delay': `${index * 120}ms` }}>
                  <img src={asset(`contact/${icon}`)} width="36" height="36" alt="" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>

      <section className="contact-visit" aria-labelledby="contact-visit-title">
        <Wave file="wave-2.svg" height="65" />
        <div className="contact-shell contact-visit__grid">
          <img data-reveal className="contact-visit__photo" src={asset('about/our-home-in-sidon.png')} alt="The Sidon Sea Castle on the Mediterranean coast" loading="lazy" />
          <div className="contact-visit__copy" data-reveal style={{ '--delay': '150ms' }}>
            <p className="contact-eyebrow">FIND YOUR WAY TO THE SEA</p>
            <h2 id="contact-visit-title">Meet us in Sidon.</h2>
            <p className="contact-visit__tagline">Ancient shores. A whole new perspective.</p>
            <p className="contact-visit__text">Discover the Mediterranean with a local diving community. From your first breath underwater to your next reef adventure, it all begins on Sidon’s coast.</p>
            <p className="contact-visit__place">SIDON, LEBANON</p>
            <p className="contact-visit__note">Before you visit, send us a message to confirm your meeting point and plan your experience.</p>
          </div>
        </div>
      </section>

      <section className="contact-faq" aria-labelledby="contact-faq-title">
        <Wave file="wave-3.svg" height="55" />
        <div className="contact-shell contact-faq__grid">
          <div data-reveal>
            <p className="contact-eyebrow contact-eyebrow--dark">GOOD TO KNOW</p>
            <h2 id="contact-faq-title">A few questions,<br />before you dive in.</h2>
            <p className="contact-faq__lead">Still curious about something?{' '}<br />Add your question to the form above.</p>
          </div>
          <dl className="contact-faq__list">
            {questions.map(([question, answer], index) => (
              <div key={question} data-reveal style={{ '--delay': `${index * 120}ms` }}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="contact-booking" aria-labelledby="contact-booking-title">
        <Wave file="wave-4.svg" height="55" />
        <div className="contact-booking__card" data-reveal>
          <img className="contact-booking__image" src={asset('about/booking-reef.png')} alt="" loading="lazy" />
          <img className="contact-booking__icon" src={asset('contact/calendar.svg')} width="62" height="61" alt="" />
          <div className="contact-booking__copy">
            <p>READY FOR YOUR NEXT ADVENTURE?</p>
            <h2 id="contact-booking-title">Book Your Dive Experience</h2>
            <p>Choose your date, customize your trip, and let's explore the sea together.</p>
          </div>
          <Link className="contact-booking__link" to="/book">Book Now</Link>
        </div>
      </section>
    </div>
  )
}
