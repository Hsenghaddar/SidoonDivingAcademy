import { useEffect, useRef, useState } from 'react'
import './OceanCleanup.css'

const litter = [
  { id: 'bottle', label: 'Plastic bottle', x: 16, y: 57, tilt: -23 },
  { id: 'can', label: 'Drink can', x: 34, y: 43, tilt: 15 },
  { id: 'bag', label: 'Plastic shopping bag', x: 53, y: 53, tilt: -12 },
  { id: 'cup', label: 'Disposable cup', x: 72, y: 43, tilt: 16 },
  { id: 'wrapper', label: 'Snack wrapper', x: 86, y: 65, tilt: -21 },
]

const icons = {
  bottle: <><path d="M18 13v-5h12v5l-2 4 7 7v13a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V24l7-7z" fill="#a7edf5" /><path d="M18 8h12M14 28h20M16 33h16" /></>,
  can: <><rect x="14" y="10" width="20" height="30" rx="4" fill="#ff966c" /><path d="M14 14h20M14 35h20M22 9l4 1" /><path d="m18 28 12-7" stroke="#ffe0a6" /></>,
  bag: <><path d="M12 21h24l3 19H9z" fill="#d5edf0" /><path d="M15 22V11a3 3 0 0 1 6 0v9m6 0v-9a3 3 0 0 1 6 0v11M14 33l6-5 6 4 7-5" /></>,
  cup: <><path d="m14 17 4 23h12l4-23z" fill="#f7cf8c" /><path d="M11 17h26v-5H11z" fill="#ff9e66" /><path d="m26 12 4-8h7" /><path d="M17 25h14" /></>,
  wrapper: <><path d="m8 15 7 2 18-2 7 4-2 5 2 6-7 4-18-2-7 2 2-7z" fill="#e7aee9" /><path d="m17 28 5-7 4 5 6-6" /><path d="m13 18 2 12m20-12-2 13" /></>,
}

function Net() {
  return (
    <svg className="cleanup-net" viewBox="0 0 132 118" width="132" height="118" aria-hidden="true">
      <path d="M63 47 107 6" stroke="#123e55" strokeWidth="9" strokeLinecap="round" />
      <path d="M63 46 107 6" stroke="#8fd1d6" strokeWidth="4" strokeLinecap="round" />
      <path d="M15 53q6 35 35 55h25q29-20 35-55" fill="#0b586c" fillOpacity=".8" stroke="#87d3d8" strokeWidth="2" />
      <path d="m25 60 43 48M43 64l39 36M62 65l31 23M83 62l19 10m-1-12-49 47M83 64l-41 35M63 65 32 87M43 62 22 72M20 72h85M29 86h67m-53 13h40" fill="none" stroke="#91d7d7" strokeWidth="1.5" opacity=".67" />
      <g className="cleanup-net__cargo" stroke="#173e4a" strokeWidth="1.5">
        <path d="m43 79-5-9 8-4 5 9 5 2 3 11-9 4-7-9z" fill="#a7edf5" />
        <rect x="65" y="75" width="12" height="16" rx="2" fill="#ff966c" transform="rotate(17 71 83)" />
        <path d="m56 91 17 2-4 8-14-2z" fill="#f7cf8c" />
      </g>
      <ellipse cx="62.5" cy="53" rx="48" ry="12" fill="#153f50" fillOpacity=".27" stroke="#b7f2eb" strokeWidth="3" />
    </svg>
  )
}

function Reef() {
  return (
    <svg className="cleanup-reef" viewBox="0 0 700 110" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70q90-30 180 5t170 7q120-31 225-7t125-7v42H0z" fill="#113c54" />
      <path d="M0 85q110-28 211 2t206-1q124-28 283 0v24H0z" fill="#082d43" />
      <g className="cleanup-corals" fill="none" strokeLinecap="round">
        <path d="M35 92q-8-32-2-48m0 26Q13 60 15 47m17 25q14-10 17-25m12 45q-7-18 9-43m-11 22q25-2 29-23m531 43q-10-20-4-57m2 33q16-15 20-31m-19 30q-19-6-25-25m56 56q9-14 7-41m-1 16q18-2 22-15" stroke="#ec9894" strokeWidth="5" />
        <path d="M100 106q12-17 7-33m-4 17q14-4 18-16m432 29q-10-20-8-27m8 19q-17-14-20-24" stroke="#67bbb1" strokeWidth="4" />
      </g>
    </svg>
  )
}

export default function OceanCleanup() {
  const stage = useRef(null)
  const resetButton = useRef(null)
  const litterButtons = useRef([])
  const [phase, setPhase] = useState('ready')
  const [collected, setCollected] = useState([])
  const complete = collected.length === litter.length
  const demoDone = phase === 'demo-done'

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setPhase((current) => current === 'ready' ? 'demo' : current)
      observer.disconnect()
    }, { threshold: 0.45 })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (phase !== 'demo') return
    const timer = window.setTimeout(() => setPhase('demo-done'), 4800)
    return () => window.clearTimeout(timer)
  }, [phase])

  function reset() {
    setCollected([])
    setPhase('manual')
  }

  function watchDemo() {
    setCollected([])
    setPhase(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'demo-done' : 'demo')
  }

  function collect(id) {
    setPhase('manual')
    const next = [...collected, id]
    setCollected(next)
    const nextIndex = litter.findIndex((item) => !next.includes(item.id))
    const nextControl = nextIndex >= 0 ? litterButtons.current[nextIndex] : resetButton.current
    nextControl?.focus({ preventScroll: true })
  }

  const announcement = complete
    ? 'Cleanup complete. You cleared all five pieces of litter in the simulation.'
    : demoDone ? 'The net lifted the litter out. Choose Try it yourself to start your cleanup.' : ''

  return (
    <section className="cleanup-experience" aria-labelledby="cleanup-title">
      <div className="cleanup-experience__copy">
        <p className="recycling-eyebrow">Interactive cleanup</p>
        <h3 id="cleanup-title">Clear a patch of reef.</h3>
        <p id="cleanup-instructions">Watch the net lift litter out of the water, then select the five items to try it yourself.</p>
        <div className="cleanup-actions">
          <button className="cleanup-action" type="button" onClick={watchDemo} disabled={phase === 'demo'}>Watch net demo</button>
          <button className="cleanup-action cleanup-action--primary" ref={resetButton} type="button" onClick={reset}>
            {demoDone ? 'Try it yourself' : 'Reset cleanup'}
          </button>
        </div>
        <p className="cleanup-progress" role="status" aria-atomic="true">
          <strong>{collected.length} / {litter.length} collected</strong>
          <span>{announcement}</span>
        </p>
      </div>
      <div className="cleanup-stage" ref={stage} data-phase={phase} data-clear={complete || demoDone}
        role="group" aria-label="Simulated reef cleanup" aria-describedby="cleanup-instructions"
        onFocus={() => { if (phase === 'demo') setPhase('manual') }}
        style={{ '--cleanup-progress': collected.length / litter.length }}>
        <Reef />
        <svg className="cleanup-fish" viewBox="0 0 128 46" width="128" height="46" aria-hidden="true">
          <g fill="currentColor">
            <path d="M11 20c12-12 26-12 40 0-14 11-28 11-40 0l-10 7V13z" />
            <path d="M68 10c8-9 18-9 28 0-10 8-20 8-28 0l-8 5V5z" />
            <path d="M91 36c10-9 21-9 33 0-12 9-23 9-33 0l-9 6V30z" />
          </g>
        </svg>
        <div className="cleanup-bubbles" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <Net />
        {litter.map(({ id, label, x, y, tilt }, index) => {
          const removed = collected.includes(id) || demoDone
          return (
            <button className="cleanup-litter" type="button" key={id} ref={(node) => { litterButtons.current[index] = node }}
              aria-label={`Collect ${label.toLowerCase()}`} aria-hidden={removed || undefined} tabIndex={removed ? -1 : 0}
              disabled={removed} data-collected={removed} onClick={() => collect(id)}
              style={{ '--litter-x': x, '--litter-y': y, '--litter-tilt': `${tilt}deg`, '--litter-delay': `${index * 130}ms` }}>
              <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="#153b4d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[id]}</svg>
            </button>
          )
        })}
      </div>
    </section>
  )
}
