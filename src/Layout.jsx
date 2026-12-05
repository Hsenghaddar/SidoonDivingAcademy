
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useLayoutEffect, useRef } from 'react'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { ShopAccountControl } from './equipment/Shop.jsx'

import './Layout.css'

const WHITE_NAV_PAGES = ['/', '/about', '/contact']

export default function Layout() {
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  const previousPath = useRef(pathname)

  const isEquipment =
    pathname === '/equipment' ||
    pathname.startsWith('/equipment/')

  useLayoutEffect(() => {
    if (
      navigation === 'PUSH' &&
      previousPath.current !== pathname
    ) {
      window.scrollTo(0, 0)
    }

    previousPath.current = pathname
  }, [pathname, navigation])

  return (
    <div className={isEquipment ? 'layout equipment-page' : 'layout'}>
      <Navbar
        active={WHITE_NAV_PAGES.includes(pathname)}
        accountControl={<ShopAccountControl />}
      />

      <main className="layout__main">
        <Outlet />
      </main>

      <Footer showWave={!isEquipment} />
    </div>
  )
}
