import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const nav = [
  { to: '/',             label: 'Dashboard',    icon: '📊' },
  { to: '/flotta',       label: 'Flotta',        icon: '🚗' },
  { to: '/stazioni',     label: 'Stazioni',      icon: '🚲' },
  { to: '/manutenzioni', label: 'Manutenzioni',  icon: '🔧' },
  { to: '/reportistica', label: 'Reportistica',  icon: '📈' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">🌿</span>
        <div>
          <div className="logo-title">Sharing</div>
          <div className="logo-sub">With Caring</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {nav.map(n => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon">{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-footer-badge">ITS Alto Adriatico 2026</div>
      </div>
    </aside>
  )
}