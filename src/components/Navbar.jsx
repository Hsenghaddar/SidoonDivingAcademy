import { useId, useRef, useState } from 'react'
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

export default function Navbar({ active = false, accountControl }) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef(null)
  const close = () => setOpen(false)

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      close()
      toggle.current?.focus()
    }
  }

  return (
    <header className={`navbar${active ? ' navbar--white' : ''}`} onKeyDown={closeOnEscape}>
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
        aria-controls={menuId}
        ref={toggle}
        onClick={() => setOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id={menuId} aria-label="Main navigation" className={`navbar__menu${open ? ' is-open' : ''}`}>
        <ul className="navbar__links">
          {LINKS.map((link) => (
            <li key={link.label}>
              <NavLink className="navbar__link" to={link.href} end={link.href === '/'} onClick={close}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <Link className="navbar__book" to="/book" onClick={close}>
          BOOK YOUR DIVE
        </Link>
      </nav>
      {accountControl && <div className="navbar__account" onClick={close}>{accountControl}</div>}
    </header>
  )
}
