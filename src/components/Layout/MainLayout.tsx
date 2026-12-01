import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

const CURRENT_YEAR = new Date().getFullYear();

export const MainLayout: React.FC = () => {
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() => {
    return localStorage.getItem('sidebarExpanded') === 'true';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarExpanded((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarExpanded', next ? 'true' : 'false');
      return next;
    });
  };

  return (
    <div className="d-flex min-vh-100">
      <div
        className={`sidebar-backdrop ${mobileMenuOpen ? 'show' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <Sidebar
        expanded={sidebarExpanded}
        mobileOpen={mobileMenuOpen}
        onToggle={handleToggleSidebar}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className={`main-content flex-grow-1 d-flex flex-column ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="container-fluid py-3 py-md-4 px-3 px-md-4 flex-grow-1">
          <Outlet />
        </main>
        <footer className="app-footer text-center py-3 border-top mt-auto small">
          <div className="container-fluid text-muted">
            &copy; {CURRENT_YEAR} - Sistema de Gestión Médica Clinica.Web
          </div>
        </footer>
      </div>
    </div>
  );
};
