import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './PrepGuide.css'

/* Diver's Prep Guide — a pop-up that explains the gear and how to get ready
   before a dive. Any page can show it:

     const [guideOpen, setGuideOpen] = useState(false)
     <button onClick={() => setGuideOpen(true)}>Open guide</button>
     <PrepGuide open={guideOpen} onClose={() => setGuideOpen(false)} />

   It closes with the X button, by clicking the blurred page behind it, or with Esc. */

const asset = (name) => `${import.meta.env.BASE_URL}${name}`

// Small line icons (24 × 24)
const icons = {
  mask: 'M3 9.5C3 8.1 4.1 7 5.5 7h13C19.9 7 21 8.1 21 9.5v2c0 1.9-1.6 3.5-3.5 3.5h-2.4l-1.6-2.4a1.8 1.8 0 0 0-3 0L8.9 15H6.5C4.6 15 3 13.4 3 11.5z',
  fins: 'M7 3h3.5l1 8.5L10 21H5.5L4 11.5zM13.5 3H17l3 8.5L18.5 21H14l-1.5-9.5z',
  suit: 'M9 3h6l3.5 4-2.5 2v12h-3.2L12 14l-.8 7H8V9L5.5 7z',
  bcd: 'M7 4h3l2 3 2-3h3l2.5 4v12h-15V8zM12 7v13M5.5 12h4M14.5 12h4',
  regulator: 'M12 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM9.5 9.5h5M12 15v3.5a2 2 0 0 0 2 2h4',
  tank: 'M9 7h6v12.5a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2zM10.5 7V4.5h3V7M12 2v2.5M9 11h6',
  computer: 'M8 6.5h8v11H8zM10 6.5V3h4v3.5M10 17.5V21h4v-3.5M12 9.5V12l1.8 1.2',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  arrowLeft: 'M15 5l-7 7 7 7',
  arrowRight: 'M9 5l7 7-7 7',
}

function Icon({ name }) {
  return <svg className="prep-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>
}

/* ---------------- CONTENT ---------------- */

const gear = [
  ['mask', 'Mask', 'Lets you see clearly underwater. It should seal on your face without the strap.'],
  ['fins', 'Fins', 'Move you with slow, long kicks from the hips, not the knees.'],
  ['suit', 'Wetsuit', 'Keeps you warm and protects your skin. Snug, but you can breathe easily.'],
  ['bcd', 'BCD (vest)', 'Holds your tank and lets you float or sink by adding or releasing air.'],
  ['regulator', 'Regulator', 'Delivers air from the tank. Your backup (octopus) is the yellow one.'],
  ['tank', 'Tank', 'Your air supply. Check it is open and full before every dive.'],
  ['computer', 'Dive computer', 'Shows your depth, dive time and when to come up. Always watch it.'],
]

const buddyCheck = [
  ['B', 'BCD', 'Inflate and deflate it. Check every button works.'],
  ['W', 'Weights', 'Right amount, secured, and easy to drop in an emergency.'],
  ['R', 'Releases', 'Know where every buckle and strap is on you and your buddy.'],
  ['A', 'Air', 'Tank open, gauge full, breathe from both regulators.'],
  ['F', 'Final OK', 'Mask, fins and computer ready. Signal OK to your buddy.'],
]

const dayBefore = {
  do: [
    'Sleep well the night before',
    'Drink plenty of water',
    'Eat a light meal 1–2 hours before diving',
    'Tell your instructor about any medicine or health condition',
  ],
  avoid: [
    'Alcohol in the 24 hours before your dive',
    'Diving with a cold or blocked nose (you won’t be able to equalize)',
    'A heavy meal right before the dive',
    'Flying in the 24 hours after diving',
  ],
}

const packingList = [
  'Swimsuit',
  'Towel and a warm layer',
  'ID and certification card (if you have one)',
  'Reef-safe sunscreen',
  'Water bottle',
  'Sunglasses and a hat',
  'Seasickness tablets for boat trips (if needed)',
  'Logbook (if you have one)',
]

const basics = [
  ['Equalize early and often', 'Pinch your nose and gently blow every meter on the way down, before your ears hurt.'],
  ['Never hold your breath', 'Breathe slowly and continuously. Holding your breath while rising can hurt your lungs.'],
  ['Come up slowly', 'Rise no faster than your smallest bubbles and make a 3-minute safety stop at 5 meters.'],
  ['Stay with your buddy', 'Keep them close and in sight the whole dive. Agree on signals before you go down.'],
]

const signals = [
  ['OK', 'Thumb and finger make a circle'],
  ['Problem', 'Flat hand rocking side to side'],
  ['Go up', 'Thumb pointing up'],
  ['Go down', 'Thumb pointing down'],
  ['Low on air', 'Fist held against your chest'],
]

/* ---------------- TABS ---------------- */

function GearTab() {
  return (
    <ul className="prep-gear">
      {gear.map(([icon, name, text], index) => (
        <li key={name} style={{ '--i': index }}>
          <span className="prep-gear__icon"><Icon name={icon} /></span>
          <div><h4>{name}</h4><p>{text}</p></div>
        </li>
      ))}
    </ul>
  )
}

function CheckTab() {
  return (
    <>
      <ol className="prep-check">
        {buddyCheck.map(([letter, name, text], index) => (
          <li key={letter} style={{ '--i': index }}>
            <span className="prep-check__letter">{letter}</span>
            <div><h4>{name}</h4><p>{text}</p></div>
          </li>
        ))}
      </ol>
      <p className="prep-tip"><strong>Tip:</strong> remember it as <em>“Begin With Review And Friend”</em>. Do it with your buddy before every dive.</p>
    </>
  )
}

function DayBeforeTab() {
  return (
    <div className="prep-columns">
      <section className="prep-list prep-list--do">
        <h4><Icon name="check" /> Do</h4>
        <ul>{dayBefore.do.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="prep-list prep-list--avoid">
        <h4><Icon name="close" /> Avoid</h4>
        <ul>{dayBefore.avoid.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </div>
  )
}

function PackTab({ packed, setPacked }) {
  function toggle(item) {
    setPacked((current) => current.includes(item) ? current.filter((x) => x !== item) : [...current, item])
  }
  const progress = packed.length / packingList.length
  return (
    <>
      <div className="prep-pack__progress" aria-live="polite">
        <span className="prep-pack__bar"><span style={{ transform: `scaleX(${progress})` }} /></span>
        <span>{packed.length} of {packingList.length} packed{packed.length === packingList.length ? ' — you’re all set!' : ''}</span>
      </div>
      <ul className="prep-pack">
        {packingList.map((item) => (
          <li key={item}>
            <label className={packed.includes(item) ? 'is-packed' : ''}>
              <input type="checkbox" checked={packed.includes(item)} onChange={() => toggle(item)} />
              <span className="prep-pack__box"><Icon name="check" /></span>
              {item}
            </label>
          </li>
        ))}
      </ul>
    </>
  )
}

function BasicsTab() {
  return (
    <>
      <ul className="prep-basics">
        {basics.map(([title, text], index) => (
          <li key={title} style={{ '--i': index }}>
            <span>{index + 1}</span>
            <div><h4>{title}</h4><p>{text}</p></div>
          </li>
        ))}
      </ul>
      <h4 className="prep-signals__title">Hand signals to know</h4>
      <ul className="prep-signals">
        {signals.map(([name, how]) => <li key={name}><strong>{name}</strong><span>{how}</span></li>)}
      </ul>
    </>
  )
}

const tabs = [
  { label: 'Know your gear', title: 'Know your gear', intro: 'The equipment you will wear, and what each piece does.', Content: GearTab },
  { label: 'Gear check', title: 'The buddy check', intro: 'Five quick checks with your buddy before entering the water.', Content: CheckTab },
  { label: 'The day before', title: 'The day before your dive', intro: 'Small habits that make your dive safer and more comfortable.', Content: DayBeforeTab },
  { label: 'What to bring', title: 'What to bring', intro: 'Tick items off as you pack. We provide all the diving gear.', Content: PackTab },
  { label: 'Underwater basics', title: 'Underwater basics', intro: 'The golden rules every diver follows.', Content: BasicsTab },
]

/* ---------------- POP-UP ---------------- */

export default function PrepGuide({ open, onClose }) {
  const dialogRef = useRef(null)
  const bodyRef = useRef(null)
  const tabsRef = useRef(null)
  const pressedBackdrop = useRef(false)
  const [tab, setTab] = useState(0)
  const [closing, setClosing] = useState(false)
  const [packed, setPacked] = useState([])

  // Open as a modal: the rest of the page becomes blurred and can't be clicked
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog && !dialog.open) {
      setTab(0)
      dialog.showModal()
      document.documentElement.classList.add('prep-guide-open') // stop the page behind from scrolling
    }
  }, [open])

  // Make sure the page can scroll again if the pop-up disappears while open
  useEffect(() => () => document.documentElement.classList.remove('prep-guide-open'), [])

  // Start each tab at the top
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
    if (!open) return
    const strip = tabsRef.current
    const active = strip?.querySelector('[aria-current="step"]')
    if (!active) return
    const bounds = strip.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.left < bounds.left || item.right > bounds.right) {
      strip.scrollBy({ left: item.left < bounds.left ? item.left - bounds.left - 8 : item.right - bounds.right + 8 })
    }
  }, [tab, open])

  function close() {
    if (closing) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setClosing(true)
    setTimeout(() => {
      dialogRef.current?.close()
      document.documentElement.classList.remove('prep-guide-open')
      setClosing(false)
      onClose()
    }, reduce ? 0 : 230) // let the closing animation play
  }

  // Clicking the blurred area outside the card closes it.
  // (Only when the click both starts and ends outside, so selecting text inside never closes it.)
  function handlePointerDown(event) { pressedBackdrop.current = event.target === event.currentTarget }
  function handleClick(event) {
    if (pressedBackdrop.current && event.target === event.currentTarget) close()
    pressedBackdrop.current = false
  }

  const { title, intro, Content } = tabs[tab]
  const last = tab === tabs.length - 1

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`prep-guide${closing ? ' is-closing' : ''}`}
      aria-labelledby="prep-guide-title"
      onCancel={(event) => { event.preventDefault(); close() }}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className="prep-guide__card">
        <header className="prep-guide__header">
          <img src={asset('courses/booking-reef.png')} alt="" />
          <div>
            <p className="prep-guide__eyebrow">Before you dive</p>
            <h2 id="prep-guide-title">Diver’s Prep Guide</h2>
            <p>Everything to know about your gear and getting ready, before you reach the dive spot.</p>
          </div>
          <button type="button" className="prep-guide__close" onClick={close} aria-label="Close the guide">
            <Icon name="close" />
          </button>
        </header>

        <nav ref={tabsRef} className="prep-guide__tabs" aria-label="Guide sections">
          {tabs.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={index === tab ? 'is-active' : index < tab ? 'is-done' : ''}
              aria-current={index === tab ? 'step' : undefined}
              onClick={() => setTab(index)}
            >
              <span>{index < tab ? <Icon name="check" /> : index + 1}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="prep-guide__body" ref={bodyRef}>
          <div className="prep-guide__section" key={tab}>
            <h3>{title}</h3>
            <p className="prep-guide__intro">{intro}</p>
            <Content packed={packed} setPacked={setPacked} />
          </div>
        </div>

        <footer className="prep-guide__footer">
          <span className="prep-guide__count">Step {tab + 1} of {tabs.length}</span>
          <div>
            {tab > 0 && (
              <button type="button" className="prep-guide__back" onClick={() => setTab(tab - 1)}>
                <Icon name="arrowLeft" /> Back
              </button>
            )}
            {last ? (
              <button type="button" className="prep-guide__next" onClick={close}>I’m ready to dive</button>
            ) : (
              <button type="button" className="prep-guide__next" onClick={() => setTab(tab + 1)}>
                Next: {tabs[tab + 1].label} <Icon name="arrowRight" />
              </button>
            )}
          </div>
        </footer>
      </div>
    </dialog>,
    document.body
  )
}
