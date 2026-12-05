import { useId, useRef, useState } from 'react'
import Brand from './Brand.jsx'
import { bookingPath, siteLinks } from './siteRoutes.js'
import './Navbar.css'

export default function Navbar({ pathname = window.location.pathname, accountControl }) {
  const [expanded, setExpanded] = useState(false)
  const menuId = useId()
  const menuButton = useRef(null)

  function isActive(href) {
    return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
  }

  function closeOnEscape(event) {
    if (event.key === 'Escape' && expanded) {
      setExpanded(false)
      menuButton.current.focus()
    }
  }

  return (
    <header className="site-navbar" onKeyDown={closeOnEscape}>
      <div className="site-navbar-inner">
        <Brand />
        <button type="button" className="site-menu-toggle" aria-label={expanded ? 'Close navigation' : 'Open navigation'}
          ref={menuButton} aria-controls={menuId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={expanded ? 'm5 5 14 14M19 5 5 19' : 'M3 6h18M3 12h18M3 18h18'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <nav id={menuId} className="site-navigation" aria-label="Main navigation" data-expanded={expanded}>
          {siteLinks.map(([name, href]) => (
            <a key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} onClick={() => setExpanded(false)}>{name}</a>
          ))}
          <a className="site-book" href={bookingPath} onClick={() => setExpanded(false)}>Book Your Try Dive</a>
        </nav>
        {accountControl && <div className="site-account-slot">{accountControl}</div>}
      </div>
    </header>
  )
}
