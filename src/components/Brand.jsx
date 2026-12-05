import { sharedAssets } from './siteRoutes.js'
import './brand.css'

export default function Brand({ stacked = false }) {
  return (
    <a href="/" aria-label="Sidon Diving Academy home" className={`site-brand${stacked ? ' site-brand--stacked' : ''}`}>
      <span className="site-brand-mark"><img src={`${sharedAssets}whale-tail-logo.png`} alt="" /></span>
      <span className="site-brand-name"><strong>SIDON</strong><span>DIVING ACADEMY</span></span>
    </a>
  )
}
