import { useLayoutEffect, useRef } from 'react'

// Adds "is-visible" to every [data-reveal] element inside the returned ref
// the first time it scrolls into view. Does nothing when reduced motion is on.
export default function useReveal() {
  const page = useRef(null)

  useLayoutEffect(() => {
    const root = page.current
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.classList.add('is-animated')

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('is-visible')
        observer.unobserve(target)
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

    root.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return page
}
