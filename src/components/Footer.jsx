import Brand from './Brand.jsx'
import { bookingPath, sharedAssets } from './siteRoutes.js'
import './Footer.css'

const columns = [
  [['Home', '/'], ['Courses & Services', '/courses'], ['Equipment', '/equipment'], ['Learn About Diving', '/learn-about-diving'], ['Explore the Sea', '/explore-the-sea']],
  [['Certifications', '/certifications'], ['About Us', '/about'], ['Contact Us', '/contact'], ['Book Now', bookingPath], ['Recycling', '/recycling']],
]

const channels = [['Instagram', 'instagram'], ['Facebook', 'facebook'], ['TikTok', 'tiktok'], ['YouTube', 'youtube']]

export default function Footer({ socialUrls = {} }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Brand stacked />
        <nav aria-label="Quick links" className="site-footer-quick">
          <h2>Quick Links</h2>
          <div className="site-footer-links">
            {columns.map((column) => (
              <ul key={column[0][1]}>
                {column.map(([name, href]) => <li key={href}><a href={href}>{name}</a></li>)}
              </ul>
            ))}
          </div>
        </nav>
        <div className="site-footer-social">
          <h2>Follow Us</h2>
          <ul>
            {channels.map(([name, icon]) => (
              <li key={icon}><a href={socialUrls[icon] ?? `https://www.${icon}.com/`} aria-label={name}>
                <img src={`${sharedAssets}${icon}.png`} alt="" />
              </a></li>
            ))}
          </ul>
        </div>
        <div className="site-footer-coral site-footer-coral--large"><img src={`${sharedAssets}footer-coral.png`} alt="" /></div>
        <div className="site-footer-coral site-footer-coral--small"><img src={`${sharedAssets}footer-coral.png`} alt="" /></div>
        <small>© 2026 Sidon Diving Academy. All rights reserved.</small>
        <p className="site-footer-tagline">Dive • Explore • Protect</p>
      </div>
    </footer>
  )
}
