import {
  Home,
  Compass,
  ShoppingCart,
  BookOpen,
  User,
  ScanLine,
  Bell,
  Sun,
  Moon,
  Smartphone,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const DOCK_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: Home, fillActive: true },
  { id: 'purchase', label: 'Stock', icon: Compass },
  { id: 'sell', label: 'Sell', icon: ShoppingCart },
  { id: 'history', label: 'Khata', icon: BookOpen },
  { id: 'settings', label: 'Profile', icon: User },
];

export default function Navbar({ page, setPage, db }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('mohib_theme') || 'light');
  const availableCount = db.inventory.filter((p) => p.status === 'Available').length;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('mohib_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <>
      {/* Top Header bar (Compact & Ivory/Espresso) */}
      <header
        style={{
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          padding: '8px 14px',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        {/* Brand / Logo */}
        <div
          className="flex items-center gap-2"
          style={{ cursor: 'pointer' }}
          onClick={() => setPage('dashboard')}
        >
          <div
            style={{
              width: 30,
              height: 30,
              background: 'var(--primary)',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 2px 6px rgba(56, 38, 29, 0.2)',
            }}
          >
            <Smartphone size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--primary)', letterSpacing: '-0.2px', lineHeight: 1.1 }}>
              {db.settings?.shopName || 'Mohib Shop'}
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              POS & Inventory
            </div>
          </div>
        </div>

        {/* Right Header Icons (Compact) */}
        <div className="flex items-center gap-1">
          {/* Barcode / Scan */}
          <button
            className="btn-icon"
            title="Scan IMEI or Search"
            onClick={() => setPage('history')}
            style={{ border: '1px solid var(--border)', borderRadius: 7, padding: '5px' }}
          >
            <ScanLine size={16} />
          </button>

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button
              className="btn-icon"
              title="Notifications"
              onClick={() => setPage('dashboard')}
              style={{ border: '1px solid var(--border)', borderRadius: 7, padding: '5px' }}
            >
              <Bell size={16} />
            </button>
            <span
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                background: 'var(--danger)',
                color: '#fff',
                fontSize: '0.6rem',
                fontWeight: 800,
                width: 14,
                height: 14,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1.5px solid var(--bg-card)',
              }}
            >
              4
            </span>
          </div>

          {/* Theme Switcher */}
          <button
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            style={{ border: '1px solid var(--border)', borderRadius: 7, padding: '5px' }}
          >
            {theme === 'light' ? <Sun size={16} color="var(--accent)" /> : <Moon size={16} color="var(--accent)" />}
          </button>

          {/* User Profile Avatar "MK" */}
          <div
            title="Owner: Muheeb Kakar"
            onClick={() => setPage('settings')}
            style={{
              width: 29,
              height: 29,
              borderRadius: '50%',
              background: 'var(--primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.74rem',
              cursor: 'pointer',
              border: '1.5px solid var(--bg-card)',
              boxShadow: '0 1px 4px rgba(56, 38, 29, 0.25)',
              marginLeft: 2,
            }}
          >
            MK
          </div>
        </div>
      </header>

      {/* FLOATING CAPSULE DOCK (Palette 2: Espresso + Cream, Compact size) */}
      <div className="floating-dock-wrapper">
        <nav className="floating-dock">
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              page === item.id ||
              (item.id === 'settings' && page === 'expenses');

            if (isActive) {
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className="dock-pill-active"
                  type="button"
                >
                  <Icon size={15} strokeWidth={2.4} fill={item.fillActive ? 'currentColor' : 'none'} />
                  <span>{item.label}</span>
                  {item.id === 'sell' && availableCount > 0 && (
                    <span className="dock-count-badge">{availableCount}</span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className="dock-circle-btn"
                title={item.label}
                type="button"
              >
                <Icon size={15} strokeWidth={2} />
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
