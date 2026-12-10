
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useLayoutEffect, useRef } from 'react'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'

import './Layout.css'
import './components/motion.css'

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
    <div className="layout">
      <Navbar />

      <main className={isEquipment ? 'layout__main equipment-page' : 'layout__main'}>
        <Outlet />
      </main>

      <Footer showWave={!isEquipment && pathname !== '/about'} />
    </div>
  )
}
