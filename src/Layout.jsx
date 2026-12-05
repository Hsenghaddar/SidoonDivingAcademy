import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import './Layout.css'

const WHITE_NAV_PAGES = ['/', '/about', '/contact']

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="layout">
      <Navbar active={WHITE_NAV_PAGES.includes(pathname)} />
      <main className="layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
