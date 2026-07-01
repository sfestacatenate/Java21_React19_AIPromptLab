import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthGuard from './components/AuthGuard';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import UsersPage from './pages/UsersPage';
import OpenRouterConfigPage from './pages/OpenRouterConfigPage';
import PromptsPage from './pages/PromptsPage';
import ChatPage from './pages/ChatPage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import './styles/layout.css';

function NavBar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        AI Prompt Lab
      </Link>
      <div className="navbar-end">
        {user && <span className="navbar-user">{user.nome}</span>}
        <button className="menu-btn" onClick={onMenuToggle} aria-label="Apri menu">
          <FontAwesomeIcon icon={faBars} />
        </button>
      </div>
    </nav>
  );
}

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <NavBar onMenuToggle={() => setSidebarOpen(v => !v)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<AuthGuard><HomePage /></AuthGuard>} />
        <Route path="/utenti" element={
          <AuthGuard><UsersPage /></AuthGuard>
        } />
        <Route path="/openrouter" element={
          <AuthGuard><OpenRouterConfigPage /></AuthGuard>
        } />
        <Route path="/prompts" element={
          <AuthGuard><PromptsPage /></AuthGuard>
        } />
        <Route path="/chat/:promptId" element={
          <AuthGuard><ChatPage /></AuthGuard>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App
