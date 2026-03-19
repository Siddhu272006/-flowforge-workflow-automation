import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = {
  Pending: '#f7971e',
  Completed: '#43e97b',
  Rejected: '#ff6b6b',
};

const ROLE_COLORS = {
  Admin: '#6c63ff',
  Manager: '#43e97b',
  Reviewer: '#f7971e',
  Employee: '#4facfe',
};

export default function MyTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    pending: 0, completed: 0, rejected: 0, total: 0,
  });
  const [filter, setFilter] = useState('Pending');
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTasks = async () => {
    try {
      const [taskRes, statsRes] = await Promise.all([
        API.get('/tasks'),
        API.get('/tasks/stats'),
      ]);
      setTasks(taskRes.data);
      setStats(statsRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleAction = async (action) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await API.post(
        `/process/${selected.process._id}/advance`,
        { action, comment }
      );
      setSuccess(`Task ${action === 'approve' ? 'approved' : 'rejected'} successfully!`);
      setSelected(null);
      setComment('');
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally { setLoading(false); }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'All') return true;
    return t.status === filter;
  });

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>My Tasks</h1>
            <p style={s.pageSub}>
              Tasks assigned to your role: {user?.role}
            </p>
          </div>
        </header>

        {/* Stats row */}
        <div style={s.statsRow}>
          {[
            { label: 'Pending', value: stats.pending, color: '#f7971e' },
            { label: 'Completed', value: stats.completed, color: '#43e97b' },
            { label: 'Rejected', value: stats.rejected, color: '#ff6b6b' },
            { label: 'Total', value: stats.total, color: '#6c63ff' },
          ].map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: stat.color }}>
                {stat.value}
              </div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={s.filterRow}>
          {['Pending', 'Completed', 'Rejected', 'All'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...s.filterBtn,
                ...(filter === f ? s.filterBtnActive : {}),
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={s.body}>
          {/* Task list */}
          <div style={s.taskList}>
            {filteredTasks.length === 0 ? (
              <div style={s.empty}>
                <div style={s.emptyIcon}>✓</div>
                <div style={s.emptyTitle}>No {filter} tasks</div>
                <div style={s.emptySub}>
                  {filter === 'Pending'
                    ? 'You are all caught up!'
                    : `No ${filter.toLowerCase()} tasks found`}
                </div>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div
                  key={task._id}
                  onClick={() => {
                    setSelected(task);
                    setError('');
                    setSuccess('');
                    setComment('');
                  }}
                  style={{
                    ...s.taskCard,
                    ...(selected?._id === task._id ? s.taskCardActive : {}),
                  }}
                >
                  <div style={s.taskTop}>
                    <span style={s.taskTitle}>{task.title}</span>
                    <span style={{
                      ...s.statusPill,
                      background: STATUS_COLORS[task.status] + '22',
                      color: STATUS_COLORS[task.status],
                    }}>
                      {task.status}
                    </span>
                  </div>
                  <div style={s.taskMeta}>
                    {task.workflow?.name}
                  </div>
                  <div style={s.taskDate}>
                    {new Date(task.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Task detail */}
          <div style={s.detailPanel}>
            {!selected ? (
              <div style={s.emptyDetail}>
                <div style={s.emptyDetailIcon}>✓</div>
                <div style={s.emptyDetailTitle}>Select a task</div>
                <div style={s.emptyDetailSub}>
                  Click a task to view details and take action
                </div>
              </div>
            ) : (
              <>
                <div style={s.detailHeader}>
                  <h2 style={s.detailTitle}>{selected.title}</h2>
                  <span style={{
                    ...s.statusPill,
                    background: STATUS_COLORS[selected.status] + '22',
                    color: STATUS_COLORS[selected.status],
                    fontSize: 13,
                    padding: '4px 14px',
                  }}>
                    {selected.status}
                  </span>
                </div>

                {/* Task info */}
                <div style={s.infoGrid}>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>Workflow</div>
                    <div style={s.infoValue}>{selected.workflow?.name}</div>
                  </div>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>Assigned Role</div>
                    <div style={{
                      ...s.infoValue,
                      color: ROLE_COLORS[selected.assignedRole],
                    }}>
                      {selected.assignedRole}
                    </div>
                  </div>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>Created</div>
                    <div style={s.infoValue}>
                      {new Date(selected.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {selected.description && (
                    <div style={{ ...s.infoItem, gridColumn: '1 / -1' }}>
                      <div style={s.infoLabel}>Description</div>
                      <div style={s.infoValue}>{selected.description}</div>
                    </div>
                  )}
                </div>

                {/* Process data */}
                {selected.process?.data &&
                  Object.keys(selected.process.data).length > 0 && (
                    <div style={s.dataCard}>
                      <div style={s.dataTitle}>Request Data</div>
                      <pre style={s.dataPre}>
                        {JSON.stringify(selected.process.data, null, 2)}
                      </pre>
                    </div>
                  )}

                {/* Action area — only for pending tasks */}
                {selected.status === 'Pending' && (
                  <div style={s.actionCard}>
                    <div style={s.actionTitle}>Take Action</div>

                    {error && <div style={s.error}>🚫 {error}</div>}
                    {success && <div style={s.successMsg}>✓ {success}</div>}

                    <div style={s.commentField}>
                      <label style={s.commentLabel}>
                        Comment (optional)
                      </label>
                      <textarea
                        placeholder="Add a comment or reason..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        style={s.commentInput}
                        onFocus={e =>
                          e.target.style.borderColor = 'var(--accent)'
                        }
                        onBlur={e =>
                          e.target.style.borderColor = 'var(--border)'
                        }
                      />
                    </div>

                    <div style={s.actionBtns}>
                      <button
                        style={s.approveBtn}
                        disabled={loading}
                        onClick={() => handleAction('approve')}
                      >
                        {loading ? 'Processing...' : '✓ Approve'}
                      </button>
                      <button
                        style={s.rejectBtn}
                        disabled={loading}
                        onClick={() => handleAction('reject')}
                      >
                        {loading ? 'Processing...' : '✕ Reject'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Completed info */}
                {selected.status !== 'Pending' && selected.completedBy && (
                  <div style={s.completedCard}>
                    <div style={s.completedTitle}>
                      {selected.status === 'Completed' ? '✓ Approved' : '✕ Rejected'} by{' '}
                      <strong>{selected.completedBy?.name}</strong>
                    </div>
                    {selected.comment && (
                      <div style={s.completedComment}>
                        💬 {selected.comment}
                      </div>
                    )}
                    <div style={s.completedDate}>
                      {new Date(selected.completedAt).toLocaleString()}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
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
  pageTitle: {
    fontFamily: 'var(--font-display)', fontSize: 24,
    fontWeight: 700, marginBottom: 4,
  },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  statsRow: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16, padding: '24px 36px 0',
  },
  statCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '20px 24px',
  },
  statNum: {
    fontFamily: 'var(--font-display)', fontSize: 32,
    fontWeight: 700, marginBottom: 4,
  },
  statLabel: { fontSize: 12, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  filterRow: {
    display: 'flex', gap: 8, padding: '20px 36px 0',
  },
  filterBtn: {
    padding: '7px 18px', background: 'var(--bg3)',
    border: '1px solid var(--border)', borderRadius: 20,
    color: 'var(--text2)', fontSize: 12, cursor: 'pointer',
    fontFamily: 'var(--font-body)', transition: 'all 0.15s',
  },
  filterBtnActive: {
    background: 'rgba(108,99,255,0.15)',
    border: '1px solid var(--accent)',
    color: 'var(--accent)', fontWeight: 600,
  },
  body: { display: 'flex', flex: 1, padding: '20px 36px', gap: 20 },
  taskList: {
    width: 320, display: 'flex', flexDirection: 'column',
    gap: 8, overflowY: 'auto',
  },
  taskCard: {
    padding: '14px 16px', borderRadius: 10,
    border: '1px solid var(--border)', cursor: 'pointer',
    background: 'var(--bg2)', transition: 'all 0.15s',
    display: 'flex', flexDirection: 'column', gap: 5,
  },
  taskCardActive: {
    border: '1px solid var(--accent)',
    background: 'rgba(108,99,255,0.08)',
  },
  taskTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', gap: 8,
  },
  taskTitle: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  statusPill: {
    padding: '2px 8px', borderRadius: 20,
    fontSize: 11, fontWeight: 600, flexShrink: 0,
  },
  taskMeta: { fontSize: 11, color: 'var(--text3)' },
  taskDate: { fontSize: 11, color: 'var(--text3)' },
  empty: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', padding: '40px 20px', gap: 8,
  },
  emptyIcon: { fontSize: 32, opacity: 0.15 },
  emptyTitle: { fontSize: 14, color: 'var(--text2)', fontWeight: 500 },
  emptySub: { fontSize: 12, color: 'var(--text3)', textAlign: 'center' },
  detailPanel: { flex: 1, overflowY: 'auto' },
  emptyDetail: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    height: '60vh', gap: 12,
  },
  emptyDetailIcon: { fontSize: 40, opacity: 0.1 },
  emptyDetailTitle: {
    fontFamily: 'var(--font-display)', fontSize: 18,
    color: 'var(--text2)',
  },
  emptyDetailSub: { fontSize: 13, color: 'var(--text3)', textAlign: 'center' },
  detailHeader: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 20,
  },
  detailTitle: {
    fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700,
  },
  infoGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr',
    gap: 14, marginBottom: 20,
  },
  infoItem: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '12px 14px',
  },
  infoLabel: {
    fontSize: 11, color: 'var(--text3)',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5,
  },
  infoValue: { fontSize: 13, color: 'var(--text)', fontWeight: 500 },
  dataCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '14px 18px', marginBottom: 20,
  },
  dataTitle: {
    fontSize: 11, color: 'var(--text3)',
    textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8,
  },
  dataPre: {
    fontSize: 12, color: 'var(--accent)',
    fontFamily: 'monospace', lineHeight: 1.6,
  },
  actionCard: {
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '20px 24px',
  },
  actionTitle: {
    fontSize: 13, fontWeight: 600, color: 'var(--text2)',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16,
  },
  error: {
    background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)',
    color: '#ff6b6b', padding: '10px 14px', borderRadius: 8,
    fontSize: 13, marginBottom: 14,
  },
  successMsg: {
    background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)',
    color: '#43e97b', padding: '10px 14px', borderRadius: 8,
    fontSize: 13, marginBottom: 14,
  },
  commentField: { marginBottom: 16 },
  commentLabel: { fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 8 },
  commentInput: {
    width: '100%', background: 'var(--bg)',
    border: '1px solid var(--border)', borderRadius: 8,
    padding: '10px 14px', color: 'var(--text)', fontSize: 13,
    outline: 'none', resize: 'vertical', minHeight: 80,
    fontFamily: 'var(--font-body)', transition: 'border-color 0.2s',
  },
  actionBtns: { display: 'flex', gap: 10 },
  approveBtn: {
    background: '#43e97b22', color: '#43e97b',
    border: '1px solid #43e97b55', borderRadius: 8,
    padding: '10px 24px', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'var(--font-body)',
  },
  rejectBtn: {
    background: '#ff6b6b22', color: '#ff6b6b',
    border: '1px solid #ff6b6b55', borderRadius: 8,
    padding: '10px 24px', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'var(--font-body)',
  },
  completedCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '14px 18px', marginTop: 16,
  },
  completedTitle: { fontSize: 13, color: 'var(--text)', marginBottom: 6 },
  completedComment: {
    fontSize: 12, color: 'var(--text3)',
    fontStyle: 'italic', marginBottom: 4,
  },
  completedDate: { fontSize: 11, color: 'var(--text3)' },
};