import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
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

export default function Navbar({ active = false }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className={`navbar${active ? ' navbar--white' : ''}`}>
      <Link className="navbar__brand" to="/" aria-label="Sidon Diving Academy home" onClick={close}>
        <span className="navbar__logo">
          <img src={active ? whaleTailWhite : whaleTail} alt="" />
        </span>
        <span className="navbar__name">
          <span className="navbar__name-main">SIDON</span>
          <span className="navbar__name-sub">DIVING ACADEMY</span>
        </span>
      </Link>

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
              <NavLink className="navbar__link" to={link.href} end onClick={close}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <Link className="navbar__book" to="/book" onClick={close}>
          BOOK YOUR DIVE
        </Link>
      </nav>
    </header>
  )
}
