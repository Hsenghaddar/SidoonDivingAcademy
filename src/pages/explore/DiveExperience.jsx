import { useEffect, useId, useRef, useState } from 'react'
import './DiveExperience.css'

const asset = (name) => `${import.meta.env.BASE_URL}explore/dive/${name}`
const checkpoints = [
  [0, 'The surface', 'Sunlight breaks across the Mediterranean.'],
  [2, 'Below the waves', 'The surface ripples above as bubbles rise past.'],
  [5, 'Sunlit shallows', 'Bands of sunlight reach into the turquoise water.'],
  [8, 'In the current', 'Small silver fish turn together in the open water.'],
  [12, 'The rocky coast', 'Limestone shelves and pockets of seagrass come into view.'],
  [16, 'Along the reef', 'Fish pass at different depths along the ledges.'],
  [20, 'Into the blue', 'Warm colors fall away as the water deepens.'],
  [24, 'Between the ledges', 'Eroded rock opens into shadowed passages.'],
  [28, 'A shape in the distance', 'A wreck begins to emerge from the haze.'],
  [32, 'The wreck', 'The bow and weathered steel come into view.'],
  [36, 'Alongside', 'Follow the edge of the wreck toward the seabed.'],
  [40, 'The view below', 'A final look across the quiet Mediterranean floor.'],
]
const motionPreference = '(prefers-reduced-motion: reduce)'
const clamp = (value) => Math.min(1, Math.max(0, value))

function useDiveScene(section, stage, canvas) {
  const [mode, setMode] = useState(() => matchMedia(motionPreference).matches ? 'still' : 'pending')
  const [depth, setDepth] = useState(0)

  useEffect(() => {
    const preference = matchMedia(motionPreference)
    let dispose = () => {}
    let generation = 0

    function start() {
      const request = ++generation
      dispose()
      if (preference.matches || !('IntersectionObserver' in window)) {
        setMode('still')
        return
      }

      setMode('pending')
      const preloader = new IntersectionObserver(async ([entry]) => {
        if (!entry.isIntersecting) return
        preloader.disconnect()
        let scene
        try {
          const { createDiveScene } = await import('./diveScene.js')
          if (request !== generation) return
          scene = createDiveScene(canvas.current, asset)
        } catch {
          if (request === generation) setMode('still')
          return
        }

        let frame = 0
        let visible = false
        let dirty = true
        let progress = 0
        let lastFrame = -Infinity
        let time = 0
        let displayedDepth = -1
        const frameInterval = matchMedia('(pointer: coarse)').matches ? 1000 / 30 : 1000 / 60

        function render(now) {
          frame = 0
          if (!visible || document.hidden) return
          if (dirty) {
            dirty = false
            const travel = section.current.offsetHeight - stage.current.offsetHeight
            progress = travel > 0 ? clamp(-section.current.getBoundingClientRect().top / travel) : 0
            const tenths = Math.round(progress * 400)
            if (tenths !== displayedDepth) {
              displayedDepth = tenths
              setDepth(tenths / 10)
            }
            stage.current.style.setProperty('--dive-progress', progress)
          }

          if (now - lastFrame >= frameInterval - 2) {
            time += Math.min((now - lastFrame) / 1000, .05)
            lastFrame = now
            scene.render(progress * 40, time)
          }
          frame = requestAnimationFrame(render)
        }

        function schedule() {
          if (frame || !visible || document.hidden) return
          dirty = true
          lastFrame = -Infinity
          frame = requestAnimationFrame(render)
        }

        function measure() { dirty = true }
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          if (visible) schedule()
          else {
            cancelAnimationFrame(frame)
            frame = 0
          }
        })
        const size = new ResizeObserver(() => {
          dirty = true
          scene.resize()
        })

        const can = canvas.current
        function lost(event) {
          event.preventDefault()
          generation++
          dispose()
          setMode('still')
        }

        can.addEventListener('webglcontextlost', lost)
        window.addEventListener('scroll', measure, { passive: true })
        document.addEventListener('visibilitychange', schedule)
        size.observe(stage.current)
        observer.observe(stage.current)
        dispose = () => {
          observer.disconnect()
          size.disconnect()
          cancelAnimationFrame(frame)
          can.removeEventListener('webglcontextlost', lost)
          window.removeEventListener('scroll', measure)
          document.removeEventListener('visibilitychange', schedule)
          scene.dispose()
        }

        scene.ready.then(() => {
          if (request === generation) setMode('live')
        }).catch(() => {
          if (request !== generation) return
          dispose()
          setMode('still')
        })
      }, { rootMargin: '500px 0px' })
      preloader.observe(section.current)
      dispose = () => preloader.disconnect()
    }

    start()
    preference.addEventListener('change', start)
    return () => {
      generation++
      preference.removeEventListener('change', start)
      dispose()
    }
  }, [section, stage, canvas])

  return { depth, mode }
}

export default function DiveExperience() {
  const section = useRef(null)
  const stage = useRef(null)
  const canvas = useRef(null)
  const end = useRef(null)
  const titleId = useId()
  const { depth, mode } = useDiveScene(section, stage, canvas)
  const checkpoint = checkpoints.findLastIndex(([threshold]) => depth >= threshold)
  const nextThreshold = checkpoints[checkpoint + 1]?.[0] ?? Infinity
  const captionOpacity = .24 + .76 * clamp((nextThreshold - depth) / .85)

  function skip() {
    end.current.focus({ preventScroll: true })
    end.current.scrollIntoView()
  }

  return (
    <>
      <section className="dive-experience" ref={section} data-mode={mode} aria-labelledby={titleId}>
        <div className="dive-stage" ref={stage}>
          <picture className="dive-stage__poster">
            <img src={asset(mode === 'still' ? 'deep-water.jpg' : 'surface.jpg')} alt="" loading="lazy" />
          </picture>
          <canvas className="dive-stage__scene" ref={canvas} aria-hidden="true" />
          <div className="dive-stage__lighting" aria-hidden="true" />
          <div className="dive-stage__header">
            <div>
              <p className="dive-stage__eyebrow">Explore the Mediterranean</p>
              <h2 id={titleId}>Dive Beneath the Surface</h2>
            </div>
            {mode !== 'still' && <button className="dive-stage__skip" type="button" onClick={skip}>Skip dive <span aria-hidden="true">↓</span></button>}
          </div>
          {mode === 'still' ? (
            <div className="dive-stage__caption">
              <h3>The Mediterranean below</h3>
              <p>Follow the journey from sunlit shallows to a wreck resting 40 meters below the surface.</p>
              <a href="#explore-sites-title">Explore dive sites <span aria-hidden="true">↓</span></a>
            </div>
          ) : (
            <>
              <div className="dive-stage__depth">
                <span className="dive-stage__reading">{depth.toFixed(1)} <small>m</small></span>
                <progress aria-label="Dive depth in meters" value={depth} max={40} />
                <div className="dive-stage__track" aria-hidden="true"><span /></div>
                <span aria-hidden="true">40 m</span>
              </div>
              <div className="dive-stage__caption">
                <div style={{ opacity: captionOpacity }}>
                  <div key={checkpoint} className="dive-stage__checkpoint">
                    <h3>{checkpoints[checkpoint][1]}</h3>
                    <p>{checkpoints[checkpoint][2]}</p>
                  </div>
                </div>
                <p className="dive-stage__instruction">{depth < 2 ? 'Scroll to dive' : depth >= 39.8 ? 'Continue to dive sites' : ''}</p>
              </div>
            </>
          )}
        </div>
      </section>
      <div ref={end} tabIndex={-1} className="dive-experience__end" aria-label="End of the underwater experience" />
    </>
  )
}
