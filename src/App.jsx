import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, useLocation } from 'react-router-dom'
import EquipmentPage from './equipment/EquipmentPage.jsx'
import { CatalogView } from './equipment/CatalogView.jsx'
import { ShopAccountControl, ShopProvider } from './equipment/Shop.jsx'
import { equipmentPaths } from './equipment/catalog.js'
import SiteLayout from './components/SiteLayout.jsx'
import { AccountProvider } from './context/AccountContext.jsx'
import './equipment/shop.css'
import './components/fonts.css'

function AppPages() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, '') || '/'
  const catalog = path === equipmentPaths.products ? 'products' : path === equipmentPaths.bundles ? 'bundles' : null
  const equipment = path === equipmentPaths.landing

  useEffect(() => {
    const title = catalog === 'products' ? 'Equipment Catalog' : catalog === 'bundles' ? 'Equipment Bundles' : equipment ? 'Equipment' : 'Page preview'
    document.title = `${title} | Sidon Diving Academy`
  }, [catalog, equipment])

  if (path === '/explore-the-sea') return <Navigate replace to="/explore" />
  if (path === '/learn-about-diving') return <Navigate replace to="/learn" />

  return (
    <div className="equipment-page">
      <AccountProvider>
        <ShopProvider>
          <SiteLayout showFooterWave={!equipment && !catalog} accountControl={<ShopAccountControl />}>
            {catalog ? <CatalogView type={catalog} /> : equipment ? <EquipmentPage /> : (
              <main className="eq-catalog">
                <h1>Page coming soon</h1>
                <p>The Equipment pages are available in this project preview.</p>
                <Link to={equipmentPaths.landing}>Browse equipment →</Link>
              </main>
            )}
          </SiteLayout>
        </ShopProvider>
      </AccountProvider>
    </div>
  )
}

export default function App() {
  return <BrowserRouter><AppPages /></BrowserRouter>
}
