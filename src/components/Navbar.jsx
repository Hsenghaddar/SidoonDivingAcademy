import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import whaleTail from '../assets/whale-tail.png'
import whaleTailWhite from '../assets/whale-tail-white.png'
import { useAccount } from '../context/AccountContext.jsx'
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

// The hamburger menu is used up to this width (matches Navbar.css)
const MENU_QUERY = '(max-width: 1279px)'

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.8 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
    </svg>
  )
}

function ShopIcons({ onNavigate }) {
  const { count, favorites, openWishlist, openAccount } = useShop()

  return (
    <div className="navbar__icons">
      {/* wishlist and account move into the menu on phones */}
      <button type="button" className="navbar__icon navbar__icon--extra" aria-label={`Open wishlist, ${favorites.length} saved`} aria-haspopup="dialog"
        onClick={(event) => { onNavigate(); openWishlist(event.currentTarget) }}>
        <HeartIcon />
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
      <span className="navbar__icon-slot">
        <AccountButton cartCount={count} wishlistCount={favorites.length}
          onOpen={(trigger) => { onNavigate(); openAccount(trigger) }} />
      </span>
    </div>
  )
}

// Wishlist and profile as full buttons inside the phone menu
function MenuAccount({ onNavigate, toggle }) {
  const { favorites, openWishlist, openAccount } = useShop()
  const { activeProfile } = useAccount()

  return (
    <div className="navbar__menu-account">
      <button type="button" className="navbar__menu-action" aria-haspopup="dialog"
        onClick={() => { onNavigate(); openWishlist(toggle.current) }}>
        <HeartIcon />
        Wishlist
        {favorites.length > 0 && <span className="navbar__menu-count">{favorites.length}</span>}
      </button>
      <button type="button" className="navbar__menu-action" aria-haspopup="dialog"
        onClick={() => { onNavigate(); openAccount(toggle.current) }}>
        <UserIcon />
        <span className="navbar__menu-name">{activeProfile?.name ?? 'Sign in'}</span>
      </button>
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
  const header = useRef(null)
  const close = () => setOpen(false)

  useEffect(() => { setOpen(false) }, [pathname])

  // While the phone menu is open: no page scrolling behind it,
  // and close it if the window grows back to the desktop layout
  useEffect(() => {
    if (!open) return
    const media = window.matchMedia(MENU_QUERY)
    const root = document.documentElement
    root.classList.add('navbar-menu-open')
    const onChange = (event) => { if (!event.matches) setOpen(false) }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
      if (event.key !== 'Tab') return
      const items = [...header.current.querySelectorAll('a[href], button:not(:disabled)')]
        .filter((element) => element.getClientRects().length > 0)
      const first = items[0]
      const last = items.at(-1)
      if (event.shiftKey && (document.activeElement === first || !header.current.contains(document.activeElement))) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !header.current.contains(document.activeElement))) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    media.addEventListener('change', onChange)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      root.classList.remove('navbar-menu-open')
      media.removeEventListener('change', onChange)
    }
  }, [open])

  const white = overlay || open

  return (
    <header className={`navbar${overlay ? ' navbar--overlay' : ''}${overlay && pathname !== '/' ? ' navbar--soft-links' : ''}${equipment ? ' navbar--equipment' : ''}${open ? ' is-open' : ''}`}
      ref={header}>
      {open && <div className="navbar__backdrop" aria-hidden="true" onClick={close} />}

      <Link className="navbar__brand" to="/" aria-label="Sidon Diving Academy home" onClick={close}>
        <span className="navbar__logo">
          <img src={white ? whaleTailWhite : whaleTail} alt="" />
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
        <MenuAccount onNavigate={close} toggle={toggle} />
        <Link className="navbar__book" to="/book" onClick={close}>
          BOOK YOUR DIVE
        </Link>
      </nav>
      <ShopIcons onNavigate={close} />
    </header>
  )
}
