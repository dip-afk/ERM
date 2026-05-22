import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { LayoutGrid, Users, Rocket, CheckSquare, BarChart2, Settings, LogOut, Calendar } from 'lucide-react';
import AuthContext from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-icon">
          <LayoutGrid size={20} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
          <span style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '0.5px' }}>Tedinfo Tech</span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 400, letterSpacing: '1px', textTransform: 'uppercase' }}>Employee Portal</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <Link to="/" className={`sidebar-link ${isActive('/') ? 'active' : ''}`}>
          <LayoutGrid size={18} />
          Dashboard
        </Link>
        <Link to="/employees" className={`sidebar-link ${isActive('/employees') ? 'active' : ''}`}>
          <Users size={18} />
          Employees
        </Link>
        <Link to="/projects" className={`sidebar-link ${isActive('/projects') ? 'active' : ''}`}>
          <Rocket size={18} />
          Projects
        </Link>
        <Link to="/tasks" className={`sidebar-link ${isActive('/tasks') ? 'active' : ''}`}>
          <CheckSquare size={18} />
          Tasks
        </Link>
        <Link to="/leaves" className={`sidebar-link ${isActive('/leaves') ? 'active' : ''}`}>
          <Calendar size={18} />
          Leaves
        </Link>
        
        {(user?.role === 'Admin' || user?.role === 'Manager') && (
            <Link to="/reports" className={`sidebar-link ${isActive('/reports') ? 'active' : ''}`}>
              <BarChart2 size={18} />
              Reports
            </Link>
        )}

        {user?.role === 'Admin' && (
            <>
              <div className="nav-group-title">System</div>
              <Link to="/settings" className={`sidebar-link ${isActive('/settings') ? 'active' : ''}`}>
                <Settings size={18} />
                Settings
              </Link>
            </>
        )}
      </nav>

      <div className="profile-widget">
        {user?.profilePicture ? (
            <img src={user.profilePicture} alt="Profile" className="profile-avatar" style={{ border: 'none', objectFit: 'cover' }} />
        ) : (
            <div className="profile-avatar" style={{ display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', fontSize:'14px' }}>
                 {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
        )}
        <div className="profile-info" style={{ flex: 1 }}>
          <h4>{user?.firstName} {user?.lastName}</h4>
          <span>{user?.role} Access</span>
        </div>
        <Link to="/profile" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 4 }}>
            <Settings size={16} />
        </Link>
        <button onClick={logout} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 4 }}>
            <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
