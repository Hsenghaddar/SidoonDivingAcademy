import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function SiteLayout({ children, accountControl, socialUrls, showFooterWave }) {
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    if (navigation === 'PUSH' && previousPath.current !== pathname) window.scrollTo(0, 0)
    previousPath.current = pathname
  }, [pathname, navigation])

  return (
    <>
      <Navbar accountControl={accountControl} />
      {children}
      <Footer socialUrls={socialUrls} showWave={showFooterWave} />
    </>
  )
}
