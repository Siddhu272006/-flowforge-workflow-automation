import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Annual Leave', 'Emergency Leave'];

const STATUS_COLORS = {
  Pending: '#f7971e', Approved: '#43e97b', Rejected: '#ff6b6b',
};

export default function LeaveApply() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [form, setForm] = useState({
    leaveType: 'Casual Leave', fromDate: '', toDate: '', reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchLeaves = async () => {
    try {
      const [lRes, sRes] = await Promise.all([
        API.get('/leave'),
        API.get('/leave/stats'),
      ]);
      setLeaves(lRes.data);
      setStats(sRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await API.post('/leave', form);
      setSuccess('Leave application submitted successfully!');
      setForm({ leaveType: 'Casual Leave', fromDate: '', toDate: '', reason: '' });
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave');
    } finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    try {
      await API.delete(`/leave/${id}`);
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel leave');
    }
  };

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Apply for Leave</h1>
            <p style={s.pageSub}>Manage your leave requests</p>
          </div>
        </header>

        {/* Stats */}
        <div style={s.statsRow}>
          {[
            { label: 'Pending', value: stats.pending, color: '#f7971e' },
            { label: 'Approved', value: stats.approved, color: '#43e97b' },
            { label: 'Rejected', value: stats.rejected, color: '#ff6b6b' },
            { label: 'Total', value: stats.total, color: '#6c63ff' },
          ].map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: stat.color }}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={s.body}>
          {/* Apply form */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>New Leave Application</div>
            {error && <div style={s.error}>{error}</div>}
            {success && <div style={s.successMsg}>✓ {success}</div>}
            <form onSubmit={handleSubmit} style={s.form}>
              <div style={s.field}>
                <label style={s.label}>Leave Type</label>
                <select value={form.leaveType}
                  onChange={e => setForm({ ...form, leaveType: e.target.value })}
                  style={s.input}>
                  {LEAVE_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div style={s.twoCol}>
                <div style={s.field}>
                  <label style={s.label}>From Date</label>
                  <input type="date" value={form.fromDate} required
                    onChange={e => setForm({ ...form, fromDate: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>To Date</label>
                  <input type="date" value={form.toDate} required
                    onChange={e => setForm({ ...form, toDate: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              <div style={s.field}>
                <label style={s.label}>Reason</label>
                <textarea value={form.reason} required
                  placeholder="Describe the reason for your leave..."
                  onChange={e => setForm({ ...form, reason: e.target.value })}
                  style={{ ...s.input, minHeight: 100, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <button type="submit" disabled={loading} style={s.primaryBtn}>
                {loading ? 'Submitting...' : '+ Submit Application'}
              </button>
            </form>
          </div>

          {/* Leave history */}
          <div style={s.historySection}>
            <div style={s.sectionTitle}>My Leave History</div>
            {leaves.length === 0 ? (
              <div style={s.empty}>No leave applications yet</div>
            ) : (
              leaves.map(leave => (
                <div key={leave._id} style={s.leaveCard}>
                  <div style={s.leaveTop}>
                    <div>
                      <div style={s.leaveType}>{leave.leaveType}</div>
                      <div style={s.leaveDates}>
                        {new Date(leave.fromDate).toLocaleDateString()} →{' '}
                        {new Date(leave.toDate).toLocaleDateString()} ·{' '}
                        <strong>{leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}</strong>
                      </div>
                    </div>
                    <span style={{
                      ...s.statusPill,
                      background: STATUS_COLORS[leave.status] + '22',
                      color: STATUS_COLORS[leave.status],
                    }}>
                      {leave.status}
                    </span>
                  </div>
                  <div style={s.leaveReason}>{leave.reason}</div>
                  {leave.reviewComment && (
                    <div style={s.reviewComment}>
                      💬 {leave.reviewedBy?.name}: {leave.reviewComment}
                    </div>
                  )}
                  {leave.status === 'Pending' && (
                    <button onClick={() => handleCancel(leave._id)} style={s.cancelBtn}>
                      Cancel Application
                    </button>
                  )}
                </div>
              ))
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
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 36px', borderBottom: '1px solid var(--border)' },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, padding: '24px 36px 0' },
  statCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px' },
  statNum: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, marginBottom: 4 },
  statLabel: { fontSize: 12, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  body: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, padding: '24px 36px' },
  formSection: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px' },
  historySection: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px', overflowY: 'auto' },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: '0.06em' },
  error: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  successMsg: { background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)', color: '#43e97b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%', fontFamily: 'var(--font-body)' },
  primaryBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', boxShadow: 'var(--shadow-accent)' },
  empty: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  leaveCard: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px', marginBottom: 10 },
  leaveTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  leaveType: { fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 },
  leaveDates: { fontSize: 12, color: 'var(--text3)' },
  statusPill: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, flexShrink: 0 },
  leaveReason: { fontSize: 12, color: 'var(--text2)', marginBottom: 8 },
  reviewComment: { fontSize: 12, color: 'var(--text3)', fontStyle: 'italic', marginBottom: 8 },
  cancelBtn: { background: 'rgba(255,107,107,0.1)', color: '#ff6b6b', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)' },
};