import { useState, useEffect } from 'react';
import API from '../api/axios';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = {
  Running: '#4facfe', Completed: '#43e97b',
  Rejected: '#ff6b6b', Pending: '#f7971e',
  Approved: '#43e97b',
};

export default function ActivityLogs() {
  const [processes, setProcesses] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [tab, setTab] = useState('processes');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pRes, lRes] = await Promise.all([
          API.get('/process'),
          API.get('/leave'),
        ]);
        setProcesses(pRes.data);
        setLeaves(lRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const ROLE_COLORS = {
    Admin: '#6c63ff', Manager: '#43e97b',
    Reviewer: '#f7971e', Employee: '#4facfe',
  };

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Activity Logs</h1>
            <p style={s.pageSub}>Full audit trail of all system activity</p>
          </div>
          <div style={s.countBadges}>
            <span style={s.countBadge}>
              {processes.length} processes
            </span>
            <span style={s.countBadge}>
              {leaves.length} leave requests
            </span>
          </div>
        </header>

        {/* Tabs */}
        <div style={s.tabs}>
          <button onClick={() => setTab('processes')}
            style={{ ...s.tab, ...(tab === 'processes' ? s.tabActive : {}) }}>
            ▶ Processes ({processes.length})
          </button>
          <button onClick={() => setTab('leaves')}
            style={{ ...s.tab, ...(tab === 'leaves' ? s.tabActive : {}) }}>
            📅 Leave Requests ({leaves.length})
          </button>
        </div>

        <div style={s.content}>
          {loading ? (
            <div style={s.empty}>Loading logs...</div>
          ) : tab === 'processes' ? (
            <table style={s.table}>
              <thead>
                <tr>
                  {['Workflow', 'Started By', 'Role', 'Status', 'Current Step', 'Date'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {processes.length === 0 ? (
                  <tr><td colSpan={6} style={s.emptyCell}>No processes found</td></tr>
                ) : (
                  processes.map((p, i) => (
                    <tr key={p._id}
                      style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td style={s.td}>
                        <span style={s.boldCell}>{p.workflow?.name}</span>
                      </td>
                      <td style={s.td}>
                        <div style={s.userCell}>
                          <div style={{
                            ...s.avatar,
                            background: ROLE_COLORS[p.startedBy?.role],
                          }}>
                            {p.startedBy?.name?.charAt(0).toUpperCase()}
                          </div>
                          {p.startedBy?.name}
                        </div>
                      </td>
                      <td style={s.td}>
                        <span style={{
                          ...s.rolePill,
                          background: ROLE_COLORS[p.startedBy?.role] + '22',
                          color: ROLE_COLORS[p.startedBy?.role],
                        }}>
                          {p.startedBy?.role}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{
                          ...s.statusPill,
                          background: STATUS_COLORS[p.status] + '22',
                          color: STATUS_COLORS[p.status],
                        }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={s.mutedCell}>
                          {p.currentStep?.name || '—'}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={s.dateCell}>
                          {new Date(p.createdAt).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table style={s.table}>
              <thead>
                <tr>
                  {['Employee', 'Leave Type', 'Duration', 'Status', 'Reviewed By', 'Date'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={6} style={s.emptyCell}>No leave requests found</td></tr>
                ) : (
                  leaves.map((l, i) => (
                    <tr key={l._id}
                      style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td style={s.td}>
                        <div style={s.userCell}>
                          <div style={{
                            ...s.avatar,
                            background: ROLE_COLORS[l.employee?.role],
                          }}>
                            {l.employee?.name?.charAt(0).toUpperCase()}
                          </div>
                          {l.employee?.name}
                        </div>
                      </td>
                      <td style={s.td}>
                        <span style={s.boldCell}>{l.leaveType}</span>
                      </td>
                      <td style={s.td}>
                        <span style={s.mutedCell}>
                          {l.totalDays} day{l.totalDays !== 1 ? 's' : ''}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{
                          ...s.statusPill,
                          background: STATUS_COLORS[l.status] + '22',
                          color: STATUS_COLORS[l.status],
                        }}>
                          {l.status}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={s.mutedCell}>
                          {l.reviewedBy?.name || '—'}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={s.dateCell}>
                          {new Date(l.createdAt).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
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
  countBadges: { display: 'flex', gap: 8 },
  countBadge: {
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 20, padding: '5px 14px', fontSize: 12, color: 'var(--text2)',
  },
  tabs: {
    display: 'flex', gap: 0,
    borderBottom: '1px solid var(--border)',
    padding: '0 36px',
  },
  tab: {
    padding: '14px 20px', background: 'none', border: 'none',
    borderBottom: '2px solid transparent', color: 'var(--text2)',
    fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)',
    transition: 'all 0.15s', marginBottom: -1,
  },
  tabActive: {
    color: 'var(--accent)', borderBottomColor: 'var(--accent)', fontWeight: 500,
  },
  content: { padding: '24px 36px', overflowX: 'auto' },
  empty: { padding: '40px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 },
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
    padding: '13px 16px', fontSize: 13,
    color: 'var(--text2)', borderBottom: '0.5px solid var(--border)',
    verticalAlign: 'middle',
  },
  boldCell: { color: 'var(--text)', fontWeight: 500 },
  mutedCell: { color: 'var(--text3)' },
  dateCell: { fontSize: 12, color: 'var(--text3)' },
  emptyCell: {
    padding: '40px', textAlign: 'center',
    color: 'var(--text3)', fontSize: 13,
  },
  userCell: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: {
    width: 26, height: 26, borderRadius: 6,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0,
  },
  rolePill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  statusPill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
};