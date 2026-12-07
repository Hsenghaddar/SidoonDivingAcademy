import { useRef, useState } from 'react'
import './OceanCleanup.css'

const asset = (file) => `${import.meta.env.BASE_URL}recycling/cleanup/${file}`
const start = { x: 50, y: 80 }
const litter = [
  { id: 'bottle', x: 15, y: 49 },
  { id: 'can', x: 32, y: 34 },
  { id: 'bag', x: 53, y: 50 },
  { id: 'cup', x: 73, y: 34 },
  { id: 'wrapper', x: 86, y: 62 },
]
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function crossesItem(from, to, item, width, height, radius) {
  const dx = (to.x - from.x) * width / 100
  const dy = (to.y - from.y) * height / 100
  const ix = (item.x - from.x) * width / 100
  const iy = (item.y - from.y) * height / 100
  const length = dx * dx + dy * dy
  const t = length ? clamp((ix * dx + iy * dy) / length, 0, 1) : 0
  return Math.hypot(ix - t * dx, iy - t * dy) <= radius
}

export default function OceanCleanup() {
  const stage = useRef(null)
  const net = useRef(null)
  const drag = useRef(null)
  const current = useRef(start)
  const [position, setPosition] = useState(start)
  const [collected, setCollected] = useState({})
  const count = Object.keys(collected).length
  const complete = count === litter.length

  function moveNet(x, y, { width, height }) {
    const previous = current.current
    const netSize = net.current.offsetWidth
    const insetX = (netSize / 2 + 2) * 100 / width
    const insetY = (netSize / 2 + 2) * 100 / height
    const next = { x: clamp(x, insetX, 100 - insetX), y: clamp(y, insetY, 100 - insetY) }
    const radius = netSize * .31
    const crossed = litter.filter((item) => crossesItem(previous, next, item, width, height, radius))
    current.current = next
    setPosition(next)
    if (crossed.length) {
      setCollected((saved) => {
        const additions = crossed.filter(({ id }) => !saved[id])
        return additions.length ? { ...saved, ...Object.fromEntries(additions.map(({ id }) => [id, next])) } : saved
      })
    }
  }

  function startDrag(event) {
    if (complete || drag.current || event.button !== 0) return
    const surface = stage.current
    const { left, top, width, height } = surface.getBoundingClientRect()
    drag.current = {
      id: event.pointerId,
      dx: current.current.x - (event.clientX - left) * 100 / width,
      dy: current.current.y - (event.clientY - top) * 100 / height,
    }
    surface.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
  }

  function moveDrag(event) {
    const held = drag.current
    if (complete || held?.id !== event.pointerId) return
    const bounds = stage.current.getBoundingClientRect()
    moveNet(
      (event.clientX - bounds.left) * 100 / bounds.width + held.dx,
      (event.clientY - bounds.top) * 100 / bounds.height + held.dy,
      bounds,
    )
  }

  function endDrag(event) {
    if (drag.current?.id === event.pointerId) drag.current = null
  }

  function moveWithKeys(event) {
    const step = arrows[event.key]
    if (!step) return
    event.preventDefault()
    if (complete) return
    const bounds = stage.current.getBoundingClientRect()
    moveNet(current.current.x + step[0] * 6, current.current.y + step[1] * 8, bounds)
  }

  function reset() {
    if (drag.current && stage.current.hasPointerCapture(drag.current.id)) stage.current.releasePointerCapture(drag.current.id)
    drag.current = null
    current.current = start
    setPosition(start)
    setCollected({})
    net.current.focus({ preventScroll: true })
  }

  return (
    <section className="cleanup-experience" aria-labelledby="cleanup-title" data-reveal>
      <div className="cleanup-experience__copy">
        <p className="recycling-eyebrow">Interactive cleanup</p>
        <h3 id="cleanup-title">Clear a patch of reef.</h3>
        <p id="cleanup-instructions">Move the net across the water to collect waste and help restore a cleaner marine environment.</p>
        <p id="cleanup-controls">Drag the net or focus it and use the arrow keys.</p>
        <progress aria-label="Cleanup progress" value={count} max={litter.length} />
        <p className="cleanup-progress" role="status">
          <strong>{count} of {litter.length} pieces collected</strong>
          {complete && <span>Cleanup complete! The reef is clear.</span>}
        </p>
        <button className="cleanup-action" type="button" onClick={reset}>Reset cleanup</button>
      </div>
      <div className="cleanup-stage" ref={stage} data-complete={complete} style={{ '--cleanup-progress': count / litter.length }}
        onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <img className="cleanup-water" src={asset('reef.jpg')} alt="" loading="lazy" />
        {litter.map(({ id, x, y }) => {
          const target = collected[id]
          return <img key={id} className="cleanup-litter" data-litter={id} data-collected={Boolean(target)} src={asset(`${id}.png`)}
            alt="" draggable="false" loading="lazy" style={{ left: `${target?.x ?? x}%`, top: `${target?.y ?? y}%` }} />
        })}
        <button ref={net} type="button" className="cleanup-net" aria-label="Cleanup net" aria-describedby="cleanup-instructions cleanup-controls"
          style={{ left: `${position.x}%`, top: `${position.y}%` }} onPointerDown={startDrag} onKeyDown={moveWithKeys}>
          <img src={asset('net.png')} alt="" draggable="false" loading="lazy" />
        </button>
      </div>
    </section>
  )
}
