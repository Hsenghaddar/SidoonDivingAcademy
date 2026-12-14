import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import { useAccount } from '../context/AccountContext.jsx'
import { useStoredValue } from '../context/localStorage.js'
import { useShop } from '../equipment/Shop.jsx'
import { formatPrice } from '../equipment/catalog.js'
import PrepGuide from '../components/PrepGuide.jsx'
import './Book.css'

const asset = (name) => `${import.meta.env.BASE_URL}${name}`

/* ---------------- DATA ----------------
   Prices are in cents, like the equipment shop (2000 = $20).
   "needs" = the certification level a diver must have (index in CERTIFICATIONS). */

const CERTIFICATIONS = ['No certification yet', 'Open Water Diver', 'Advanced Open Water', 'Rescue Diver or higher']

const groups = [
  ['try', 'Try diving'],
  ['course', 'Courses'],
  ['dive', 'Fun dives'],
  ['service', 'Services'],
]

const experiences = [
  { id: 'discover-scuba', group: 'try', title: 'Discover Scuba', text: 'Your first breath underwater with an instructor at your side. No experience needed.', image: 'courses/course-discover-scuba.png', hourly: 2000, hours: 3, needs: 0, atSea: true, note: 'Gear included' },
  { id: 'open-water', group: 'course', title: 'Open Water Diver', text: 'Your first certification: theory, pool and sea dives.', image: 'courses/course-open-water.png', hourly: 3000, hours: 20, needs: 0, atSea: true, note: 'Gear included' },
  { id: 'advanced', group: 'course', title: 'Advanced Open Water', text: 'Go deeper and build confidence with navigation and deep dives.', image: 'courses/course-advanced.png', hourly: 2000, hours: 12, needs: 1, atSea: true, note: 'Gear included' },
  { id: 'rescue', group: 'course', title: 'Rescue & Specialties', text: 'Handle emergencies and explore wrecks, night dives and more.', image: 'courses/course-rescue.png', hourly: 5000, hours: 10, needs: 2, atSea: true, note: 'Gear included' },
  { id: 'boat-trip', group: 'dive', title: 'Boat trip & fun dive', text: 'Two guided dives at the site of your choice along the coast.', image: 'explore/site-tyre.png', price: 4500, unit: 'per diver', needs: 1, atSea: true },
  { id: 'private-guide', group: 'dive', title: 'Private guide', text: 'A dedicated guide for photography, families or small groups.', image: 'explore/life-sea-turtles.png', price: 6000, unit: 'per diver', needs: 1, atSea: true },
  { id: 'equipment-rental', group: 'service', title: 'Equipment rental', text: 'Mask, fins, wetsuit and regulator, fitted for you.', icon: 'courses/icon-gear.svg', price: 2500, unit: 'per diver, per day', needs: 0, atSea: false },
  { id: 'tank-fills', group: 'service', title: 'Tank fills', text: 'Air and nitrox fills for certified divers.', icon: 'courses/icon-tank.svg', price: 800, unit: 'per tank', needs: 1, atSea: false, countLabel: 'Number of tanks' },
]

const addOns = [
  { id: 'gear', title: 'Full gear rental', text: 'BCD, regulator, wetsuit, mask and fins', price: 2500, perDiver: true, for: ['boat-trip', 'private-guide'] },
  { id: 'nitrox', title: 'Nitrox tanks', text: 'For nitrox-certified divers', price: 1000, perDiver: true, for: ['boat-trip', 'private-guide'] },
  { id: 'photos', title: 'Underwater photos', text: 'A set of edited photos from your dive', price: 3000, perDiver: false, for: ['discover-scuba', 'open-water', 'advanced', 'rescue', 'boat-trip', 'private-guide'] },
]

const sites = [
  ['Saida', 'explore/site-saida.png'],
  ['Tyre', 'explore/site-tyre.png'],
  ['Batroun', 'explore/site-batroun.png'],
]

const slots = [
  ['morning', 'Morning', '8:30 – 12:00'],
  ['afternoon', 'Afternoon', '13:30 – 17:00'],
]

const stepNames = ['Experience', 'Customize', 'Your details', 'Review']

/* ---------------- HELPERS ---------------- */

const findExperience = (id) => experiences.find((item) => item.id === id) ?? null
const pricePerDiver = (item) => item.price ?? item.hourly * item.hours
const priceLabel = (item) => item.price
  ? `${formatPrice(item.price)} ${item.unit}`
  : `${formatPrice(item.hourly)}/hour · ${item.hours} hours`

function localDate(offsetDays) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toLocaleDateString('en-CA') // YYYY-MM-DD
}

const formatDate = (value) => value
  ? new Date(`${value}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  : ''

function priceLines(choice) {
  const item = findExperience(choice.experience)
  if (!item) return { lines: [], total: 0 }
  const count = Number(choice.divers) || 1
  const lines = [[`${item.title} × ${count}`, pricePerDiver(item) * count]]
  addOns
    .filter((extra) => choice.addOns.includes(extra.id) && extra.for.includes(item.id))
    .forEach((extra) => lines.push([extra.perDiver ? `${extra.title} × ${count}` : extra.title, extra.perDiver ? extra.price * count : extra.price]))
  return { lines, total: lines.reduce((sum, [, amount]) => sum + amount, 0) }
}

const emptyChoice = { experience: '', site: '', date: '', slot: 'morning', divers: 1, addOns: [] }
const emptyDetails = { name: '', phone: '', email: '', certification: 0, notes: '', health: false }

/* ---------------- SMALL PIECES ---------------- */

function Field({ label, id, wide, children }) {
  return (
    <div className={`book-field${wide ? ' book-field--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

function Summary({ choice }) {
  const item = findExperience(choice.experience)
  const { lines, total } = priceLines(choice)
  return (
    <aside className="book-card book-summary" aria-labelledby="book-summary-title">
      <h2 id="book-summary-title">Your booking</h2>
      {!item ? (
        <p className="book-summary__empty">Choose an experience to start. Your booking details and total appear here.</p>
      ) : (
        <>
          <div className="book-summary__item">
            {item.image
              ? <img src={asset(item.image)} alt="" />
              : <span className="book-icon-box"><img src={asset(item.icon)} alt="" /></span>}
            <div>
              <strong>{item.title}</strong>
              <span>{priceLabel(item)}</span>
            </div>
          </div>
          <dl className="book-summary__facts">
            {choice.site && <><dt>Dive site</dt><dd>{choice.site}</dd></>}
            {choice.date && <><dt>Date</dt><dd>{formatDate(choice.date)}</dd></>}
            {choice.date && <><dt>Time</dt><dd>{slots.find(([id]) => id === choice.slot)?.[2]}</dd></>}
            <dt>{item.countLabel ?? 'Divers'}</dt><dd>{choice.divers}</dd>
          </dl>
          <ul className="book-summary__lines">
            {lines.map(([label, amount]) => <li key={label}><span>{label}</span><span>{formatPrice(amount)}</span></li>)}
          </ul>
          <p className="book-summary__total"><span>Total</span><strong>{formatPrice(total)}</strong></p>
          <p className="book-summary__note">Pay at the center in cash or with Whish. Free changes up to 48 hours before.</p>
        </>
      )}
    </aside>
  )
}

function Confirmation({ booking, onAnother, onGuide }) {
  const next = [
    ['We confirm your booking', `Our team calls or WhatsApps you on ${booking.phone} within 24 hours.`],
    ['Get ready', 'Arrive at our Sidon dive center 30 minutes early with an ID and your certification card if you have one.'],
    ['Pay at the center', `Pay ${formatPrice(booking.total)} in cash or with Whish on the day.`],
  ]
  return (
    <section className="book-card book-done" aria-labelledby="book-done-title">
      <span className="book-done__check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <h2 id="book-done-title" tabIndex="-1">See you underwater, {booking.name.split(' ')[0]}!</h2>
      <p className="book-done__number">Booking number <strong>{booking.number}</strong></p>
      <p className="book-done__lead">{booking.title} · {formatDate(booking.date)}{booking.site ? ` · ${booking.site}` : ''}</p>
      <ol className="book-done__steps">
        {next.map(([title, text], index) => (
          <li key={title} style={{ '--i': index }}>
            <span>{index + 1}</span>
            <div>
              <h3>{title}</h3><p>{text}</p>
              {index === 1 && (
                <button type="button" className="book-link book-done__guide" onClick={onGuide}>Read the Diver’s Prep Guide →</button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="book-done__actions">
        <button type="button" className="book-button" onClick={onAnother}>Book another experience</button>
        <Link className="book-link" to="/explore">Explore the dive sites</Link>
      </div>
    </section>
  )
}

function MyBookings({ bookings, signedIn, onCancel, onSignIn }) {
  if (!bookings.length) return null
  return (
    <section className="book-mine" aria-labelledby="book-mine-title">
      <div className="book-shell">
        <p className="book-eyebrow">Your trips</p>
        <h2 id="book-mine-title">My Bookings</h2>
        {!signedIn && (
          <p className="book-mine__hint">
            These bookings are saved on this device.{' '}
            <button type="button" className="book-link" onClick={(event) => onSignIn(event.currentTarget)}>Sign in</button>{' '}
            to keep future bookings with your account.
          </p>
        )}
        <ul className="book-mine__list">
          {bookings.map((booking) => (
            <li key={booking.number} className={`book-card book-mine__item${booking.status === 'cancelled' ? ' is-cancelled' : ''}`}>
              <div>
                <span className="book-mine__number">{booking.number}</span>
                <h3>{booking.title}</h3>
                <p>{formatDate(booking.date)} · {slots.find(([id]) => id === booking.slot)?.[1]}{booking.site ? ` · ${booking.site}` : ''} · {booking.divers} {booking.divers === 1 ? 'person' : 'people'}</p>
              </div>
              <div className="book-mine__side">
                <strong>{formatPrice(booking.total)}</strong>
                {booking.status === 'cancelled'
                  ? <span className="book-mine__status">Cancelled</span>
                  : <button type="button" className="book-link" onClick={() => onCancel(booking.number)}>Cancel booking</button>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- PAGE ---------------- */

export default function Book() {
  const page = useReveal()
  const [params] = useSearchParams()
  const { activeProfile } = useAccount()
  const { openAccount } = useShop()
  const owner = activeProfile?.id ?? 'guest'
  const [savedBookings, setBookings] = useStoredValue(`sidoon-bookings-v1:${owner}`, [])
  const bookings = Array.isArray(savedBookings) ? savedBookings : []

  // A "Book" button elsewhere can open this page with something already chosen,
  // e.g. /book?item=open-water or /book?site=Tyre
  const startItem = findExperience(params.get('item'))?.id ?? ''
  const startSite = sites.find(([name]) => name.toLowerCase() === params.get('site')?.toLowerCase())?.[0] ?? ''

  const [step, setStep] = useState(1)
  const [choice, setChoice] = useState({ ...emptyChoice, experience: startItem, site: startSite })
  const [details, setDetails] = useState({ ...emptyDetails, name: activeProfile?.name ?? '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const panelRef = useRef(null)
  const firstRender = useRef(true)

  const item = findExperience(choice.experience)
  const extras = item ? addOns.filter((extra) => extra.for.includes(item.id)) : []

  // If the visitor signs in during booking, fill in their name
  useEffect(() => {
    if (activeProfile?.name) setDetails((current) => current.name ? current : { ...current, name: activeProfile.name })
  }, [activeProfile?.name])

  // When the step changes, move the screen and keyboard focus to the new step
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    const panel = panelRef.current
    if (!panel) return
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    panel.querySelector('h2')?.focus({ preventScroll: true })
  }, [step, done])

  function update(setter) {
    return (event) => {
      const { name, value, type, checked } = event.target
      setter((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
      setError('')
    }
  }

  function chooseExperience(id) {
    setChoice((current) => ({ ...current, experience: id, addOns: [] }))
    setError('')
  }

  function toggleAddOn(id) {
    setChoice((current) => ({
      ...current,
      addOns: current.addOns.includes(id) ? current.addOns.filter((extra) => extra !== id) : [...current.addOns, id],
    }))
  }

  function next(event) {
    event.preventDefault()
    if (step === 1 && !item) return setError('Please choose an experience to continue.')
    if (step === 2 && item.atSea && !choice.site) return setError('Please choose a dive site.')
    if (step === 3 && Number(details.certification) < item.needs) {
      return setError(`${item.title} needs the ${CERTIFICATIONS[item.needs]} certification. Not certified yet? Start with Discover Scuba or the Open Water Diver course.`)
    }
    setError('')
    setStep(step + 1)
  }

  function confirm() {
    const { total } = priceLines(choice)
    const booking = {
      number: `SDA-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      experience: item.id,
      title: item.title,
      site: item.atSea ? choice.site : '',
      date: choice.date,
      slot: choice.slot,
      divers: Number(choice.divers),
      addOns: choice.addOns,
      name: details.name.trim(),
      phone: details.phone.trim(),
      email: details.email.trim(),
      total,
      status: 'upcoming',
    }
    setBookings((current) => [booking, ...(Array.isArray(current) ? current : [])])
    setDone(booking)
  }

  function startOver() {
    setChoice(emptyChoice)
    setDetails({ ...emptyDetails, name: activeProfile?.name ?? '' })
    setDone(null)
    setStep(1)
  }

  function cancelBooking(number) {
    setBookings((current) => current.map((booking) => booking.number === number ? { ...booking, status: 'cancelled' } : booking))
  }

  return (
    <div className="book-page" ref={page}>
      {/* ---------- HERO ---------- */}
      <section className="book-hero motion-discovery" aria-labelledby="book-title">
        <img className="book-hero__image motion-discovery-image" src={asset('book/booking-reef.png')} alt="" fetchPriority="high" />
        <div className="book-hero__bubbles" aria-hidden="true" data-reveal>
          {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
        </div>
        <img className="book-wave book-hero__top-wave" src={asset('book/header-wave.svg')} alt="" />
        <div className="book-shell book-hero__copy">
          <p className="book-hero__eyebrow">Book your dive</p>
          <h1 id="book-title">Plan Your Next<br />Underwater Adventure</h1>
          <p>Pick your experience, choose a dive site and a date, and we handle the rest. It only takes a minute.</p>
        </div>
        <img className="book-wave book-hero__aqua-wave" src={asset('book/hero-wave-aqua.svg')} alt="" />
        <img className="book-wave book-hero__pale-wave" src={asset('book/hero-wave-pale.svg')} alt="" />
      </section>

      {/* ---------- BOOKING ---------- */}
      <section className="book-main" aria-label="Booking form">
        <div className={`book-shell book-main__grid${done ? ' book-main__grid--done' : ''}`}>
          <div className="book-panel" ref={panelRef}>
            {done ? <Confirmation booking={done} onAnother={startOver} onGuide={() => setGuideOpen(true)} /> : (
              <form className="book-card book-form" onSubmit={next} noValidate={step === 1 || step === 4}>
                <ol className="book-progress" aria-label="Booking steps">
                  {stepNames.map((name, index) => {
                    const number = index + 1
                    return (
                      <li key={name} className={number < step ? 'is-done' : ''} aria-current={number === step ? 'step' : undefined}>
                        {number < step
                          ? <button type="button" onClick={() => setStep(number)}>{name}</button>
                          : <span>{name}</span>}
                      </li>
                    )
                  })}
                </ol>

                <div className="book-step" key={step}>
                  {step === 1 && (
                    <>
                      <h2 tabIndex="-1">What would you like to do?</h2>
                      {groups.map(([group, label]) => (
                        <fieldset className="book-group" key={group}>
                          <legend>{label}</legend>
                          <div className="book-options">
                            {experiences.filter((option) => option.group === group).map((option) => (
                              <label key={option.id} className={`book-option${choice.experience === option.id ? ' is-selected' : ''}`}>
                                <input type="radio" name="experience" value={option.id} checked={choice.experience === option.id} onChange={() => chooseExperience(option.id)} />
                                {option.image
                                  ? <img className="book-option__photo" src={asset(option.image)} alt="" loading="lazy" />
                                  : <span className="book-icon-box"><img src={asset(option.icon)} alt="" /></span>}
                                <span className="book-option__text">
                                  <strong>{option.title}</strong>
                                  <span>{option.text}</span>
                                  {option.needs > 0 && <em>Needs {CERTIFICATIONS[option.needs]}</em>}
                                </span>
                                <span className="book-option__price">
                                  {formatPrice(pricePerDiver(option))}
                                  <small>{option.price ? option.unit : `${option.hours} h · ${option.note}`}</small>
                                </span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      ))}
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <h2 tabIndex="-1">Customize your {item.title}</h2>
                      {item.atSea && (
                        <fieldset className="book-group">
                          <legend>Dive site</legend>
                          <div className="book-sites">
                            {sites.map(([name, image]) => (
                              <label key={name} className={`book-site${choice.site === name ? ' is-selected' : ''}`}>
                                <input type="radio" name="site" value={name} checked={choice.site === name} onChange={update(setChoice)} />
                                <img src={asset(image)} alt="" loading="lazy" />
                                <span>{name}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}

                      <div className="book-grid">
                        <Field label="Date *" id="book-date">
                          <input id="book-date" name="date" type="date" required min={localDate(1)} max={localDate(180)} value={choice.date} onChange={update(setChoice)} />
                        </Field>
                        <Field label={`${item.countLabel ?? 'Number of divers'} *`} id="book-divers">
                          <input id="book-divers" name="divers" type="number" required min="1" max="8" value={choice.divers} onChange={update(setChoice)} />
                        </Field>
                      </div>

                      <fieldset className="book-group">
                        <legend>Time</legend>
                        <div className="book-choices">
                          {slots.map(([id, label, time]) => (
                            <label key={id} className={`book-choice${choice.slot === id ? ' is-selected' : ''}`}>
                              <input type="radio" name="slot" value={id} checked={choice.slot === id} onChange={update(setChoice)} />
                              <span><strong>{label}</strong><span>{time}</span></span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      {extras.length > 0 && (
                        <fieldset className="book-group">
                          <legend>Add-ons</legend>
                          <div className="book-choices">
                            {extras.map((extra) => (
                              <label key={extra.id} className={`book-choice${choice.addOns.includes(extra.id) ? ' is-selected' : ''}`}>
                                <input type="checkbox" checked={choice.addOns.includes(extra.id)} onChange={() => toggleAddOn(extra.id)} />
                                <span><strong>{extra.title}</strong><span>{extra.text}</span></span>
                                <span className="book-choice__price">+{formatPrice(extra.price)}{extra.perDiver ? ' / diver' : ''}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <h2 tabIndex="-1">Your details</h2>
                      {!activeProfile && (
                        <p className="book-form__hint">
                          Have an account?{' '}
                          <button type="button" className="book-link" onClick={(event) => openAccount(event.currentTarget)}>Sign in</button>{' '}
                          to save this booking to it.
                        </p>
                      )}
                      <div className="book-grid">
                        <Field label="Full name *" id="book-name">
                          <input id="book-name" name="name" autoComplete="name" required value={details.name} onChange={update(setDetails)} />
                        </Field>
                        <Field label="Phone number *" id="book-phone">
                          <input id="book-phone" name="phone" type="tel" autoComplete="tel" placeholder="+961 …" required value={details.phone} onChange={update(setDetails)} />
                        </Field>
                        <Field label="Email address *" id="book-email" wide>
                          <input id="book-email" name="email" type="email" autoComplete="email" required value={details.email} onChange={update(setDetails)} />
                        </Field>
                        <Field label="Your diving certification *" id="book-cert" wide>
                          <select id="book-cert" name="certification" value={details.certification} onChange={update(setDetails)}>
                            {CERTIFICATIONS.map((label, index) => <option key={label} value={index}>{label}</option>)}
                          </select>
                        </Field>
                        <Field label="Notes (optional)" id="book-notes" wide>
                          <textarea id="book-notes" name="notes" rows="3" placeholder="Wetsuit sizes, special requests…" value={details.notes} onChange={update(setDetails)} />
                        </Field>
                      </div>
                      <label className="book-check">
                        <input type="checkbox" name="health" required checked={details.health} onChange={update(setDetails)} />
                        <span>I confirm every diver is in good health to dive and is 10 years or older. *</span>
                      </label>
                    </>
                  )}

                  {step === 4 && (
                    <>
                      <h2 tabIndex="-1">Review your booking</h2>
                      <dl className="book-review">
                        <div><dt>Experience</dt><dd>{item.title}</dd></div>
                        {item.atSea && <div><dt>Dive site</dt><dd>{choice.site}</dd></div>}
                        <div><dt>Date & time</dt><dd>{formatDate(choice.date)} · {slots.find(([id]) => id === choice.slot)?.[2]}</dd></div>
                        <div><dt>{item.countLabel ?? 'Divers'}</dt><dd>{choice.divers}</dd></div>
                        <div><dt>Name</dt><dd>{details.name}</dd></div>
                        <div><dt>Contact</dt><dd>{details.phone} · {details.email}</dd></div>
                        <div><dt>Certification</dt><dd>{CERTIFICATIONS[details.certification]}</dd></div>
                        {details.notes && <div><dt>Notes</dt><dd>{details.notes}</dd></div>}
                      </dl>
                    </>
                  )}
                </div>

                {error && <p className="book-error" role="alert">{error}</p>}

                <div className="book-form__actions">
                  {step > 1 && <button type="button" className="book-link" onClick={() => { setError(''); setStep(step - 1) }}>← Back</button>}
                  {step < 4
                    ? <button type="submit" className="book-button">Continue</button>
                    : <button type="button" className="book-button" onClick={confirm}>Confirm booking · {formatPrice(priceLines(choice).total)}</button>}
                </div>
              </form>
            )}
          </div>

          {!done && <Summary choice={choice} />}
        </div>
      </section>

      <MyBookings bookings={bookings} signedIn={Boolean(activeProfile)} onCancel={cancelBooking} onSignIn={openAccount} />
      <PrepGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  )
}
