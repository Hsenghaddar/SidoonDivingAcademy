import { Link } from 'react-router-dom'
import whaleTail from '../assets/whale-tail.png'
import coral from '../assets/coral.png'
import instagram from '../assets/instagram.png'
import facebook from '../assets/facebook.png'
import tiktok from '../assets/tiktok.png'
import youtube from '../assets/youtube.png'
import wave from '../assets/wave.svg'
import './Footer.css'

const LINK_GROUPS = [
  {
    title: 'Quick Links',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Courses & Services', href: '/courses' },
      { label: 'Equipment', href: '/equipment' },
      { label: 'Explore the Sea', href: '/explore' },
    ],
  },
  {
    title: 'The Academy',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Certifications', href: '/courses#certifications' },
      { label: 'Book Now', href: '/book' },
    ],
  },
]

const SOCIALS = [
  { label: 'Instagram', icon: instagram, key: 'instagram' },
  { label: 'Facebook', icon: facebook, key: 'facebook' },
  { label: 'TikTok', icon: tiktok, key: 'tiktok' },
  { label: 'YouTube', icon: youtube, key: 'youtube' },
]

export default function Footer({ showWave = true, socialUrls = {} }) {
  return (
    <footer className="footer">
      {/* wave that sits on top of the footer, overlapping the section above */}
      {showWave && <img className="footer__wave" src={wave} alt="" aria-hidden="true" />}

      <div className="footer__inner">
        <div className="footer__about">
          <Link className="footer__brand" to="/" aria-label="Sidon Diving Academy home">
            <span className="footer__logo">
              <img src={whaleTail} alt="" />
            </span>
            <span className="footer__name">SIDON<br />DIVING ACADEMY</span>
          </Link>
          <p className="footer__tagline">Dive • Explore • Protect</p>
          <p className="footer__text">Discover a deeper connection<br />with the Mediterranean.</p>
        </div>

        {LINK_GROUPS.map((group) => (
          <nav key={group.title} className="footer__group" aria-label={group.title}>
            <h2 className="footer__heading">{group.title}</h2>
            <ul className="footer__list">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="footer__follow">
          <h2 className="footer__heading">Follow Us</h2>
          <ul className="footer__social">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={socialUrls[s.key] ?? `https://www.${s.key}.com/`} aria-label={s.label} target="_blank" rel="noreferrer">
                  <img src={s.icon} alt="" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__bottom">
          <p>© 2026 Sidon Diving Academy. All rights reserved.</p>
          <p>Sidon, Lebanon <span aria-hidden="true">•</span> Mediterranean Sea</p>
        </div>

        <div className="footer__coral" aria-hidden="true">
          <img src={coral} alt="" />
        </div>
      </div>
    </footer>
  )
}
