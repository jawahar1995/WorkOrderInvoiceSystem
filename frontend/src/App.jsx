import { useEffect, useState } from 'react';
import { NavLink, Routes, Route, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  FileText,
  Menu,
  X,
  FileCheck2,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import Customers from './pages/Customers.jsx';
import WorkOrders from './pages/WorkOrders.jsx';
import Invoices from './pages/Invoices.jsx';
import './App.css';

const pages = [
  ['/', 'Dashboard', 'Overview & KPIs', LayoutDashboard, Dashboard],
  ['/customers', 'Customers', 'Accounts & billing', Users, Customers],
  ['/work-orders', 'Work orders', 'Jobs & scheduling', ClipboardList, WorkOrders],
  ['/invoices', 'Invoices', 'GST & PDFs', FileText, Invoices],
];

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const activePage = pages.find(([to]) => to === pathname) || pages[0];

  return (
    <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <div
        className={`nav-backdrop ${mobileOpen ? 'show' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`sidenav ${mobileOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            <FileCheck2 size={21} strokeWidth={2.2} />
          </span>

          <div className="brand-text">
            <strong>Work Order &amp;</strong>
            <span>
              Invoice <em>System</em>
            </span>
          </div>

          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            type="button"
            className="drawer-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-section-label">Workspace</div>

        <nav className="nav-list">
          {pages.map(([to, label, hint, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end
              data-tooltip={label}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-wrap">
                <Icon size={19} strokeWidth={2.15} />
              </span>
              <span className="nav-copy">
                <span className="nav-label">{label}</span>
                <span className="nav-hint">{hint}</span>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="sidenav-footer">
          <div className="footer-badge">
            <Sparkles size={14} />
            <span>GST Ready</span>
          </div>
          <p>Manage works, generate invoices, and track collections.</p>
        </div>
      </aside>

      <div className="content-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={21} />
            </button>
            <div className="topbar-meta">
              <span className="topbar-title">{activePage[1]}</span>
              <span className="topbar-sub">{activePage[2]}</span>
            </div>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            {pages.map(([path, , , , Page]) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
          </Routes>
        </main>
      </div>
    </div>
  );
}
