import { useState } from 'react'
import whaleTail from '../assets/whale-tail.png'
import whaleTailWhite from '../assets/whale-tail-white.png'
import './Navbar.css'

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Equipment', href: '/equipment' },
  { label: 'Courses & Services', href: '/courses' },
  { label: 'Explore the Sea', href: '/explore' },
  { label: 'Recycling', href: '/recycling' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

/**
 * <Navbar active />  -> white logo and links (for dark backgrounds / photos)
 * <Navbar />         -> blue logo and links (for light backgrounds)
 * The background is always transparent.
 */
export default function Navbar({ active = false }) {
  const [open, setOpen] = useState(false)

  return (
    <header className={`navbar${active ? ' navbar--white' : ''}`}>
      <a className="navbar__brand" href="/" aria-label="Sidon Diving Academy home">
        <span className="navbar__logo">
          <img src={active ? whaleTailWhite : whaleTail} alt="" />
        </span>
        <span className="navbar__name">
          <span className="navbar__name-main">SIDON</span>
          <span className="navbar__name-sub">DIVING ACADEMY</span>
        </span>
      </a>

      <button
        type="button"
        className="navbar__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav className={`navbar__menu${open ? ' is-open' : ''}`}>
        <ul className="navbar__links">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a className="navbar__link" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a className="navbar__book" href="/book">
          BOOK YOUR DIVE
        </a>
      </nav>
    </header>
  )
}
