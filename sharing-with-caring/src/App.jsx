import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles/global.css'
import Sidebar from './components/organisms/Sidebar'
import Dashboard from './pages/Dashboard'
import Flotta from './pages/Flotta'
import Stazioni from './pages/Stazioni'
import Manutenzioni from './pages/Manutenzioni'
import Reportistica from './pages/Reportistica'

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/flotta" element={<Flotta />} />
            <Route path="/stazioni" element={<Stazioni />} />
            <Route path="/manutenzioni" element={<Manutenzioni />} />
            <Route path="/reportistica" element={<Reportistica />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}