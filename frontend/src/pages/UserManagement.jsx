import { useState, useEffect } from 'react';
import API from '../api/axios';
import Sidebar from '../components/Sidebar';

const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

const ROLES = ['Admin', 'Manager', 'Reviewer', 'Employee'];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/auth/users');
      setUsers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(u => {
    const matchRole = filter === 'All' || u.role === filter;
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const roleCounts = ROLES.reduce((acc, role) => {
    acc[role] = users.filter(u => u.role === role).length;
    return acc;
  }, {});

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>User Management</h1>
            <p style={s.pageSub}>{users.length} total users</p>
          </div>
        </header>

        {/* Role stats */}
        <div style={s.statsRow}>
          {ROLES.map(role => (
            <div key={role} style={s.statCard}>
              <div style={{ ...s.statNum, color: ROLE_COLORS[role] }}>
                {roleCounts[role] || 0}
              </div>
              <div style={s.statLabel}>{role}s</div>
            </div>
          ))}
        </div>

        {/* Search + filter */}
        <div style={s.toolbar}>
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={s.searchInput}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <div style={s.filterRow}>
            {['All', ...ROLES].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* User table */}
        <div style={s.tableWrap}>
          {loading ? (
            <div style={s.emptyState}>Loading users...</div>
          ) : filtered.length === 0 ? (
            <div style={s.emptyState}>No users found</div>
          ) : (
            <table style={s.table}>
              <thead>
                <tr>
                  {['User', 'Email', 'Role', 'Joined'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u._id}
                    style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={s.td}>
                      <div style={s.userCell}>
                        <div style={{
                          ...s.avatar,
                          background: ROLE_COLORS[u.role],
                        }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={s.userName}>{u.name}</span>
                      </div>
                    </td>
                    <td style={s.td}>
                      <span style={s.email}>{u.email}</span>
                    </td>
                    <td style={s.td}>
                      <span style={{
                        ...s.rolePill,
                        background: ROLE_COLORS[u.role] + '22',
                        color: ROLE_COLORS[u.role],
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={s.date}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

const s = {
  shell: { display: 'flex', minHeight: '100vh', background: 'var(--bg)' },
  main: { marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '28px 36px', borderBottom: '1px solid var(--border)',
  },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  statsRow: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16, padding: '24px 36px 0',
  },
  statCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '18px 22px',
  },
  statNum: {
    fontFamily: 'var(--font-display)', fontSize: 30,
    fontWeight: 700, marginBottom: 4,
  },
  statLabel: {
    fontSize: 12, color: 'var(--text3)',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  },
  toolbar: {
    display: 'flex', alignItems: 'center',
    gap: 16, padding: '20px 36px 0', flexWrap: 'wrap',
  },
  searchInput: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '9px 14px', color: 'var(--text)',
    fontSize: 13, outline: 'none', transition: 'border-color 0.2s',
    width: 260, fontFamily: 'var(--font-body)',
  },
  filterRow: { display: 'flex', gap: 6 },
  filterBtn: {
    padding: '7px 14px', background: 'var(--bg3)',
    border: '1px solid var(--border)', borderRadius: 20,
    color: 'var(--text2)', fontSize: 12, cursor: 'pointer',
    fontFamily: 'var(--font-body)', transition: 'all 0.15s',
  },
  filterBtnActive: {
    background: 'rgba(108,99,255,0.15)',
    border: '1px solid var(--accent)',
    color: 'var(--accent)', fontWeight: 600,
  },
  tableWrap: { padding: '20px 36px', overflowX: 'auto' },
  table: {
    width: '100%', borderCollapse: 'collapse',
    background: 'var(--bg2)', borderRadius: 12,
    overflow: 'hidden', border: '1px solid var(--border)',
  },
  th: {
    padding: '12px 16px', textAlign: 'left',
    fontSize: 11, color: 'var(--text3)',
    textTransform: 'uppercase', letterSpacing: '0.08em',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg3)',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '0.5px solid var(--border)',
    verticalAlign: 'middle',
  },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 32, height: 32, borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0,
  },
  userName: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  email: { fontSize: 13, color: 'var(--text2)' },
  rolePill: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  date: { fontSize: 12, color: 'var(--text3)' },
  emptyState: {
    padding: '40px', textAlign: 'center',
    color: 'var(--text3)', fontSize: 14,
  },
};