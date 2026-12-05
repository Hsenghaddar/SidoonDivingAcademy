import { useEffect } from 'react'
import EquipmentPage from './equipment/EquipmentPage.jsx'
import { CatalogView } from './equipment/CatalogView.jsx'
import { ShopAccountControl, ShopProvider } from './equipment/Shop.jsx'
import { equipmentPaths } from './equipment/catalog.js'
import SiteLayout from './components/SiteLayout.jsx'
import { AccountProvider } from './context/AccountContext.jsx'
import './equipment/shop.css'

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const catalog = path === equipmentPaths.products ? 'products' : path === equipmentPaths.bundles ? 'bundles' : null
  const equipment = path === equipmentPaths.landing

  useEffect(() => {
    const title = catalog === 'products' ? 'Equipment Catalog' : catalog === 'bundles' ? 'Equipment Bundles' : equipment ? 'Equipment' : 'Page preview'
    document.title = `${title} | Sidon Diving Academy`
  }, [catalog, equipment])

  return (
    <div className="equipment-page">
      <AccountProvider>
        <ShopProvider>
          <SiteLayout pathname={path} accountControl={<ShopAccountControl />}>
            {catalog ? <CatalogView type={catalog} /> : equipment ? <EquipmentPage /> : (
              <main className="eq-catalog">
                <h1>Page coming soon</h1>
                <p>The Equipment pages are available in this project preview.</p>
                <a href={equipmentPaths.landing}>Browse equipment →</a>
              </main>
            )}
          </SiteLayout>
        </ShopProvider>
      </AccountProvider>
    </div>
  )
}
