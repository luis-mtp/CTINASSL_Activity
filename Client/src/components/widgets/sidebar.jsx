import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/sidebar.css';

// ! Receives UserId argument from the DashboardLayout 
function Sidebar({ user }) {
  // ! NEW CODE
  const navigate = useNavigate();
  const activeUser = user || { name: 'Loading...', email: '' };

  const handleLogout = () => {
    localStorage.removeItem('shelflyUserId');
    localStorage.removeItem('shelflyUser');
    navigate('/login');
  };
  // ! END NEW CODE

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        {/* User Profile Header */}
        <div className="sidebar-profile">
          <NavLink
            to="/account"
            className="sidebar-avatar-link"
            title="Account Settings"
            aria-label="Open Account Settings"
          >
            <div className="sidebar-avatar">
              <svg viewBox="0 0 24 24" fill="currentColor" className="avatar-svg">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
            <span className="sidebar-avatar-badge" aria-hidden="true">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </span>
          </NavLink>

          <h3 className="sidebar-username">{activeUser.name}</h3>
          <p className="sidebar-email">{activeUser.email}</p>
        </div>

        <hr className="sidebar-divider" />

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className="sidebar-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/inventory" className="sidebar-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <span>Inventory Catalog</span>
          </NavLink>

          <NavLink to="/sales" className="sidebar-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>Sales &amp; Trends</span>
          </NavLink>

          <NavLink to="/stock-activity" className="sidebar-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 14" />
            </svg>
            <span>Stock Activity</span>
          </NavLink>
        </nav>
      </div>

      {/* Bottom Logout Button */}
      <button type="button" className="sidebar-logout" onClick={handleLogout}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;