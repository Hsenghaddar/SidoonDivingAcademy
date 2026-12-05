import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function SiteLayout({ children, pathname, accountControl, socialUrls }) {
  return (
    <>
      <Navbar pathname={pathname} accountControl={accountControl} />
      {children}
      <Footer socialUrls={socialUrls} />
    </>
  )
}
