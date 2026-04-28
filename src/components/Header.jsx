import { useState } from 'react'
import {
  FaHome, FaListAlt, FaBuilding, FaFileContract, FaUser, FaSignOutAlt,
  FaBars, FaTimes, FaWallet
} from 'react-icons/fa'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: FaHome },
  { id: 'transactions', label: 'Transaction Details', icon: FaListAlt },
  { id: 'about', label: 'About Company', icon: FaBuilding },
  { id: 'terms', label: 'Terms & Conditions', icon: FaFileContract },
  { id: 'profile', label: 'Profile', icon: FaUser },
]

export default function Header({ currentPage, onPageChange, onLogout, userName = 'Naveen' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleNavClick = (pageId) => {
    onPageChange(pageId)
    setMobileMenuOpen(false)
  }

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Logo/Brand */}
        <div className="header-brand">
          <div className="brand-logo">
            <FaWallet size={20} />
          </div>
          <span className="brand-name">Save Up</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="header-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${currentPage === id ? 'active' : ''}`}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* User Actions */}
        <div className="header-actions">
          <div className="user-info">
            <div className="user-avatar">
              <FaUser size={14} />
            </div>
            <span className="user-name">{userName}</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <FaSignOutAlt size={14} />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu">
          <div className="mobile-nav-header">
            <div className="mobile-user-info">
              <div className="mobile-user-avatar">
                <FaUser size={16} />
              </div>
              <span className="mobile-user-name">{userName}</span>
            </div>
          </div>

          <nav className="mobile-nav-list">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`mobile-nav-item ${currentPage === id ? 'active' : ''}`}
                onClick={() => handleNavClick(id)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="mobile-nav-footer">
            <button className="mobile-logout-btn" onClick={onLogout}>
              <FaSignOutAlt size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}