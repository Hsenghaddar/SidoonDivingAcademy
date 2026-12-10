import { useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import whaleTail from '../assets/whale-tail.png'
import whaleTailWhite from '../assets/whale-tail-white.png'
import { useShop } from '../equipment/Shop.jsx'
import { AccountButton } from './AccountMenu.jsx'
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

const OVERLAY_ROUTES = ['/', '/about', '/contact']

function ShopIcons({ onNavigate }) {
  const { count, favorites, openWishlist, openAccount } = useShop()

  return (
    <div className="navbar__icons">
      <button type="button" className="navbar__icon" aria-label={`Open wishlist, ${favorites.length} saved`} aria-haspopup="dialog"
        onClick={(event) => { onNavigate(); openWishlist(event.currentTarget) }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.8 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z" />
        </svg>
        {favorites.length > 0 && <span className="navbar__badge">{favorites.length}</span>}
      </button>
      <NavLink className="navbar__icon" to="/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`} onClick={onNavigate}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.5 3.5h2.6l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.1l1.7-6.8H6" />
          <circle cx="9.5" cy="19.6" r="1.4" />
          <circle cx="17.5" cy="19.6" r="1.4" />
        </svg>
        {count > 0 && <span className="navbar__badge">{count}</span>}
      </NavLink>
      <AccountButton cartCount={count} wishlistCount={favorites.length}
        onOpen={(trigger) => { onNavigate(); openAccount(trigger) }} />
    </div>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()
  const overlay = OVERLAY_ROUTES.includes(pathname)
  const equipment = pathname === '/equipment' || pathname.startsWith('/equipment/')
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
    <header className={`navbar${overlay ? ' navbar--overlay' : ''}${overlay && pathname !== '/' ? ' navbar--soft-links' : ''}${equipment ? ' navbar--equipment' : ''}`}
      onKeyDown={closeOnEscape}>
      <Link className="navbar__brand" to="/" aria-label="Sidon Diving Academy home" onClick={close}>
        <span className="navbar__logo">
          <img src={overlay ? whaleTailWhite : whaleTail} alt="" />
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
      <ShopIcons onNavigate={close} />
    </header>
  )
}
