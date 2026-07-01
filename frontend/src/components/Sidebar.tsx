import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHouse, faUsers, faGear, faRightFromBracket, faXmark, faFileLines } from '@fortawesome/free-solid-svg-icons';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/login');
  };

  return (
    <>
      <div className={`sidebar-overlay${open ? ' open' : ''}`} onClick={onClose} />
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-header">
          <h2>Menu</h2>
          <button className="sidebar-close" onClick={onClose} aria-label="Chiudi menu">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <ul className="sidebar-nav">
          <li>
            <NavLink to="/" end className="sidebar-link" onClick={onClose}>
              <FontAwesomeIcon icon={faHouse} />
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/prompts" className="sidebar-link" onClick={onClose}>
              <FontAwesomeIcon icon={faFileLines} />
              Prompt
            </NavLink>
          </li>
          <li>
            <NavLink to="/openrouter" className="sidebar-link" onClick={onClose}>
              <FontAwesomeIcon icon={faGear} />
              OpenRouter
            </NavLink>
          </li>
          {user?.ruolo === 'ADMIN' && (
            <li>
              <NavLink to="/utenti" className="sidebar-link" onClick={onClose}>
                <FontAwesomeIcon icon={faUsers} />
                Utenti
              </NavLink>
            </li>
          )}
        </ul>

        {user && (
          <button className="sidebar-logout" onClick={handleLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} />
            Logout
          </button>
        )}
      </aside>
    </>
  );
}
