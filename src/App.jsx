import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Equipment from './pages/Equipment.jsx'
import Courses from './pages/Courses.jsx'
import Explore from './pages/Explore.jsx'
import Recycling from './pages/Recycling.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Book from './pages/Book.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/recycling" element={<Recycling />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<Book />} />        </Route>
      </Routes>
    </BrowserRouter>
  )
}
