import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const MainLayout: React.FC = () => {
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() => {
    return localStorage.getItem('sidebarExpanded') === 'true';
  });

  const handleToggleSidebar = () => {
    setSidebarExpanded((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarExpanded', next ? 'true' : 'false');
      return next;
    });
  };

  return (
    <div className="d-flex min-vh-100">
      <Sidebar expanded={sidebarExpanded} onToggle={handleToggleSidebar} />
      <div className={`main-content flex-grow-1 d-flex flex-column ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
        <Navbar />
        <main className="container-fluid py-4 px-4 flex-grow-1">
          <Outlet />
        </main>
        <footer className="app-footer text-center py-3 border-top mt-auto small">
          <div className="container-fluid text-muted">
            &copy; {new Date().getFullYear()} - Sistema de Gestión Médica Clinica.Web - Todos los derechos reservados.
          </div>
        </footer>
      </div>
    </div>
  );
};
