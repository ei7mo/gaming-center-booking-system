import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import DevicesPage from './pages/DevicesPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

const navItems = [
  { to: '/', label: 'Devices', end: true },
  { to: '/bookings', label: 'Bookings', end: false },
  { to: '/admin', label: 'Admin', end: false },
];

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="NEXUS home">
          <span className="brand-mark">N</span>
          <span className="brand-text">
            NEXUS <small>GAMING CENTER</small>
          </span>
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="page-container">
        <Routes>
          <Route path="/" element={<DevicesPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>NEXUS Gaming Center Booking System</span>
        <span>Choose a station, pick a time, game on.</span>
      </footer>
    </div>
  );
}
