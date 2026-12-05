import { Link } from 'react-router-dom'
import whaleTail from '../assets/whale-tail.png'
import coral from '../assets/coral.png'
import instagram from '../assets/instagram.png'
import facebook from '../assets/facebook.png'
import tiktok from '../assets/tiktok.png'
import youtube from '../assets/youtube.png'
import wave from '../assets/wave.svg'
import './Footer.css'

const QUICK_LINKS = [
  [
    { label: 'Home', href: '/' },
    { label: 'Courses & Services', href: '/courses' },
    { label: 'Equipment', href: '/equipment' },
    { label: 'Learn About Diving', href: '/learn' },
    { label: 'Explore the Sea', href: '/explore' },
  ],
  [
    { label: 'Certifications', href: '/certifications' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Book Now', href: '/book' },
  ],
]

// Replace '#' with the academy's real profile URLs.
const SOCIALS = [
  { label: 'Instagram', icon: instagram, href: '#' },
  { label: 'Facebook', icon: facebook, href: '#' },
  { label: 'TikTok', icon: tiktok, href: '#' },
  { label: 'YouTube', icon: youtube, href: '#' },
]

export default function Footer() {
  return (
    <footer className="footer">
      {/* wave that sits on top of the footer, overlapping the section above */}
      <img className="footer__wave" src={wave} alt="" aria-hidden="true" />

      <div className="footer__inner">
        <Link className="footer__brand" to="/" aria-label="Sidon Diving Academy home">
          <span className="footer__logo">
            <img src={whaleTail} alt="" />
          </span>
          <span className="footer__name-main">SIDON</span>
          <span className="footer__name-sub">DIVING ACADEMY</span>
        </Link>

        <div className="footer__quick">
          <h2 className="footer__heading">Quick Links</h2>
          <div className="footer__columns">
            {QUICK_LINKS.map((column, i) => (
              <ul key={i} className="footer__list">
                {column.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="footer__follow">
          <h2 className="footer__heading">Follow Us</h2>
          <ul className="footer__social">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                  <img src={s.icon} alt="" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="footer__copy">© 2026 Sidon Diving Academy. All rights reserved.</p>
        <p className="footer__tagline">Dive • Explore • Protect</p>

        <div className="footer__coral footer__coral--big" aria-hidden="true">
          <img src={coral} alt="" />
        </div>
        <div className="footer__coral footer__coral--small" aria-hidden="true">
          <img src={coral} alt="" />
        </div>
      </div>
    </footer>
  )
}
