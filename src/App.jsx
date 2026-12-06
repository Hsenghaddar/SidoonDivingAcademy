
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Courses from './pages/Courses.jsx'
import Explore from './pages/Explore.jsx'
import Recycling from './pages/Recycling.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Book from './pages/Book.jsx'
import Cart from './pages/Cart.jsx'

import EquipmentPage from './equipment/EquipmentPage.jsx'
import { CatalogView } from './equipment/CatalogView.jsx'
import { ShopProvider } from './equipment/Shop.jsx'
import { AccountProvider } from './context/AccountContext.jsx'

import './equipment/shop.css'
import './components/fonts.css'

export default function App() {
  return (
    <BrowserRouter>
      <AccountProvider>
        <ShopProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route
                path="/equipment/products"
                element={<CatalogView type="products" />}
              />
              <Route
                path="/equipment/bundles"
                element={<CatalogView type="bundles" />}
              />
              <Route path="/courses" element={<Courses />} />
              <Route path="/explore" element={<Explore />} />
              <Route
                path="/explore-the-sea"
                element={<Navigate to="/explore" replace />}
              />
              <Route path="/recycling" element={<Recycling />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/book" element={<Book />} />
              <Route path="/cart" element={<Cart />} />
            </Route>
          </Routes>
        </ShopProvider>
      </AccountProvider>
    </BrowserRouter>
  )
}
