import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState({ processes: [], leaves: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, recentRes] = await Promise.all([
          API.get('/dashboard/stats'),
          API.get('/dashboard/recent'),
        ]);
        setStats(statsRes.data);
        setRecent(recentRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const roleColor = ROLE_COLORS[user?.role];

  const adminCards = stats?.role === 'Admin' ? [
    { label: 'Total Workflows', value: stats.totalWorkflows, color: '#6c63ff' },
    { label: 'Total Users', value: stats.totalUsers, color: '#4facfe' },
    { label: 'Running Processes', value: stats.runningProcesses, color: '#f7971e' },
    { label: 'Completed Processes', value: stats.completedProcesses, color: '#43e97b' },
    { label: 'Pending Tasks', value: stats.pendingTasks, color: '#ff6b6b' },
    { label: 'Pending Leaves', value: stats.pendingLeaves, color: '#9090a8' },
  ] : [];

  const managerCards = stats?.role === 'Manager' ? [
    { label: 'Pending Tasks', value: stats.pendingTasks, color: '#f7971e' },
    { label: 'Completed Tasks', value: stats.completedTasks, color: '#43e97b' },
    { label: 'Pending Leave Requests', value: stats.pendingLeaves, color: '#ff6b6b' },
    { label: 'Total Leaves', value: stats.totalLeaves, color: '#4facfe' },
    { label: 'Running Processes', value: stats.runningProcesses, color: '#6c63ff' },
  ] : [];

  const reviewerCards = stats?.role === 'Reviewer' ? [
    { label: 'Pending Tasks', value: stats.pendingTasks, color: '#f7971e' },
    { label: 'Completed Tasks', value: stats.completedTasks, color: '#43e97b' },
    { label: 'My Leaves', value: stats.myLeaves, color: '#4facfe' },
    { label: 'My Processes', value: stats.myProcesses, color: '#6c63ff' },
  ] : [];

  const employeeCards = stats?.role === 'Employee' ? [
    { label: 'Pending Tasks', value: stats.pendingTasks, color: '#f7971e' },
    { label: 'Completed Tasks', value: stats.completedTasks, color: '#43e97b' },
    { label: 'My Leaves', value: stats.myLeaves, color: '#4facfe' },
    { label: 'Pending Leaves', value: stats.pendingLeaves, color: '#ff6b6b' },
    { label: 'My Requests', value: stats.myProcesses, color: '#6c63ff' },
  ] : [];

  const cards = adminCards.length ? adminCards
    : managerCards.length ? managerCards
    : reviewerCards.length ? reviewerCards
    : employeeCards;

  const STATUS_COLORS = {
    Running: '#4facfe', Completed: '#43e97b',
    Rejected: '#ff6b6b', Cancelled: '#9090a8',
    Pending: '#f7971e', Approved: '#43e97b',
  };

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={s.pageSub}>
              Here's your {user?.role} overview
            </p>
          </div>
          <div style={{
            ...s.roleBadge,
            background: roleColor + '22',
            color: roleColor,
            border: `1px solid ${roleColor}44`,
          }}>
            {user?.role}
          </div>
        </header>

        {loading ? (
          <div style={s.loading}>Loading dashboard...</div>
        ) : (
          <div style={s.content}>
            {/* Stats grid */}
            <div style={s.statsGrid}>
              {cards.map(card => (
                <div key={card.label} style={s.statCard}>
                  <div style={{ ...s.statNum, color: card.color }}>
                    {card.value ?? 0}
                  </div>
                  <div style={s.statLabel}>{card.label}</div>
                </div>
              ))}
            </div>

            <div style={s.twoCol}>
              {/* Recent processes */}
              <div style={s.section}>
                <div style={s.sectionTitle}>Recent Processes</div>
                {recent.processes.length === 0 ? (
                  <div style={s.emptySection}>No processes yet</div>
                ) : (
                  recent.processes.map(p => (
                    <div key={p._id} style={s.recentItem}>
                      <div style={s.recentLeft}>
                        <div style={s.recentName}>{p.workflow?.name}</div>
                        <div style={s.recentMeta}>
                          by {p.startedBy?.name} ·{' '}
                          {new Date(p.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span style={{
                        ...s.statusPill,
                        background: STATUS_COLORS[p.status] + '22',
                        color: STATUS_COLORS[p.status],
                      }}>
                        {p.status}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Recent leave requests */}
              <div style={s.section}>
                <div style={s.sectionTitle}>Recent Leave Requests</div>
                {recent.leaves.length === 0 ? (
                  <div style={s.emptySection}>No leave requests yet</div>
                ) : (
                  recent.leaves.map(l => (
                    <div key={l._id} style={s.recentItem}>
                      <div style={s.recentLeft}>
                        <div style={s.recentName}>{l.employee?.name}</div>
                        <div style={s.recentMeta}>
                          {l.leaveType} · {l.totalDays} day{l.totalDays !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <span style={{
                        ...s.statusPill,
                        background: STATUS_COLORS[l.status] + '22',
                        color: STATUS_COLORS[l.status],
                      }}>
                        {l.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const s = {
  shell: { display: 'flex', minHeight: '100vh', background: 'var(--bg)' },
  main: { marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column' },
  header: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    padding: '28px 36px', borderBottom: '1px solid var(--border)',
  },
  pageTitle: {
    fontFamily: 'var(--font-display)', fontSize: 24,
    fontWeight: 700, marginBottom: 4,
  },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  roleBadge: {
    padding: '8px 16px', borderRadius: 20,
    fontSize: 13, fontWeight: 600,
  },
  loading: {
    padding: '60px 36px', color: 'var(--text3)',
    fontSize: 14, textAlign: 'center',
  },
  content: { padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: 28 },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 16,
  },
  statCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '20px 24px',
  },
  statNum: {
    fontFamily: 'var(--font-display)', fontSize: 36,
    fontWeight: 700, marginBottom: 6,
  },
  statLabel: {
    fontSize: 12, color: 'var(--text3)',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  },
  twoCol: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20,
  },
  section: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '20px 24px',
  },
  sectionTitle: {
    fontSize: 13, fontWeight: 600, color: 'var(--text)',
    marginBottom: 16, textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  emptySection: { fontSize: 13, color: 'var(--text3)', padding: '8px 0' },
  recentItem: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '0.5px solid var(--border)',
  },
  recentLeft: { flex: 1 },
  recentName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 3 },
  recentMeta: { fontSize: 11, color: 'var(--text3)' },
  statusPill: {
    padding: '2px 10px', borderRadius: 20,
    fontSize: 11, fontWeight: 600, flexShrink: 0,
  },
};