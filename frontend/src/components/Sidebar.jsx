import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { path: '/workflows', icon: '⬡', label: 'Workflows' },
  { path: '/rules', icon: '⚙', label: 'Rule Engine' },
  { path: '/process', icon: '▶', label: 'Processes' },
  { path: '/users', icon: '👥', label: 'Users' },
  { path: '/logs', icon: '📋', label: 'Activity Logs' },
];

const MANAGER_NAV = [
  { path: '/tasks', icon: '✓', label: 'My Tasks' },
  { path: '/leave/approve', icon: '📅', label: 'Leave Approvals' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

const REVIEWER_NAV = [
  { path: '/tasks', icon: '✓', label: 'My Tasks' },
  { path: '/my-requests', icon: '📄', label: 'My Requests' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

const EMPLOYEE_NAV = [
  { path: '/tasks', icon: '✓', label: 'My Tasks' },
  { path: '/submit', icon: '+', label: 'Submit Request' },
  { path: '/my-requests', icon: '📄', label: 'My Requests' },
  { path: '/leave', icon: '📅', label: 'Apply Leave' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

const NAV_MAP = {
  Admin: ADMIN_NAV,
  Manager: MANAGER_NAV,
  Reviewer: REVIEWER_NAV,
  Employee: EMPLOYEE_NAV,
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = NAV_MAP[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={s.sidebar}>
      <div style={s.sidebarTop}>
        {/* Brand */}
        <div style={s.brand}>
          <div style={s.logo}>⚡</div>
          <span style={s.brandName}>FlowForge</span>
        </div>

        {/* Role badge */}
        <div style={{
          ...s.roleBadge,
          background: ROLE_COLORS[user?.role] + '22',
          color: ROLE_COLORS[user?.role],
          border: `1px solid ${ROLE_COLORS[user?.role]}44`,
        }}>
          {user?.role} Portal
        </div>

        {/* Nav */}
        <div style={s.navSection}>
          <div style={s.navLabel}>Menu</div>
          {navItems.map(item => (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                ...s.navItem,
                ...(location.pathname === item.path ? s.navItemActive : {}),
              }}
              onMouseEnter={e => {
                if (location.pathname !== item.path)
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              }}
              onMouseLeave={e => {
                if (location.pathname !== item.path)
                  e.currentTarget.style.background = 'transparent';
              }}
            >
              <span style={s.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* User card */}
      <div style={s.userCard}>
        <div style={{
          ...s.avatar,
          background: ROLE_COLORS[user?.role],
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div style={s.userInfo}>
          <div style={s.userName}>{user?.name}</div>
          <div style={s.userRole}>{user?.role}</div>
        </div>
        <button
          onClick={handleLogout}
          style={s.logoutBtn}
          title="Sign out"
          onMouseEnter={e => e.target.style.color = '#ff6b6b'}
          onMouseLeave={e => e.target.style.color = 'var(--text3)'}
        >
          ↪
        </button>
      </div>
    </aside>
  );
}

const ROLE_COLORS = {
  Admin: '#6c63ff',
  Manager: '#43e97b',
  Reviewer: '#f7971e',
  Employee: '#4facfe',
};

const s = {
  sidebar: {
    width: 240,
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '24px 16px',
    position: 'fixed',
    height: '100vh',
    top: 0,
    left: 0,
    zIndex: 100,
  },
  sidebarTop: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '0 8px',
  },
  logo: {
    width: 32, height: 32,
    background: 'var(--accent)',
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 15,
  },
  brandName: {
    fontFamily: 'var(--font-display)',
    fontSize: 17,
    fontWeight: 700,
    color: 'var(--text)',
  },
  roleBadge: {
    padding: '6px 12px',
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
    textAlign: 'center',
    letterSpacing: '0.04em',
  },
  navSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  navLabel: {
    fontSize: 10,
    color: 'var(--text3)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    padding: '0 12px',
    marginBottom: 6,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    fontSize: 13,
    color: 'var(--text2)',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  navItemActive: {
    background: 'rgba(108,99,255,0.12)',
    color: 'var(--accent)',
    fontWeight: 500,
  },
  navIcon: {
    fontSize: 14,
    width: 18,
    textAlign: 'center',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    background: 'var(--bg3)',
    borderRadius: 10,
    border: '1px solid var(--border)',
  },
  avatar: {
    width: 32, height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
    color: '#fff',
  },
  userInfo: { flex: 1, minWidth: 0 },
  userName: {
    fontSize: 13,
    fontWeight: 500,
    color: 'var(--text)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userRole: {
    fontSize: 11,
    color: 'var(--text3)',
    marginTop: 1,
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text3)',
    cursor: 'pointer',
    fontSize: 16,
    padding: 4,
    flexShrink: 0,
    transition: 'color 0.15s',
  },
};