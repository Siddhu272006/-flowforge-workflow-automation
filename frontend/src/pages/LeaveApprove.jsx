import { useState, useEffect } from 'react';
import API from '../api/axios';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = {
  Pending: '#f7971e', Approved: '#43e97b', Rejected: '#ff6b6b',
};

export default function LeaveApprove() {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchLeaves = async () => {
    try {
      const { data } = await API.get('/leave');
      setLeaves(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleAction = async (action) => {
    setLoading(true); setError(''); setSuccess('');
    try {
      await API.put(`/leave/${selected._id}/action`, { action, comment });
      setSuccess(`Leave ${action} successfully!`);
      setSelected(null);
      setComment('');
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally { setLoading(false); }
  };

  const filtered = leaves.filter(l => filter === 'All' || l.status === filter);

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Leave Approvals</h1>
            <p style={s.pageSub}>Review and action team leave requests</p>
          </div>
          <div style={s.countBadge}>
            {leaves.filter(l => l.status === 'Pending').length} pending
          </div>
        </header>

        <div style={s.filterRow}>
          {['Pending', 'Approved', 'Rejected', 'All'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}>
              {f}
            </button>
          ))}
        </div>

        <div style={s.body}>
          <div style={s.leftCol}>
            {filtered.length === 0 ? (
              <div style={s.empty}>No {filter.toLowerCase()} requests</div>
            ) : (
              filtered.map(leave => (
                <div key={leave._id} onClick={() => { setSelected(leave); setError(''); setSuccess(''); setComment(''); }}
                  style={{ ...s.leaveCard, ...(selected?._id === leave._id ? s.leaveCardActive : {}) }}>
                  <div style={s.leaveTop}>
                    <span style={s.leaveName}>{leave.employee?.name}</span>
                    <span style={{ ...s.statusPill, background: STATUS_COLORS[leave.status] + '22', color: STATUS_COLORS[leave.status] }}>
                      {leave.status}
                    </span>
                  </div>
                  <div style={s.leaveType}>{leave.leaveType}</div>
                  <div style={s.leaveDates}>
                    {new Date(leave.fromDate).toLocaleDateString()} → {new Date(leave.toDate).toLocaleDateString()} · {leave.totalDays} days
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={s.rightCol}>
            {!selected ? (
              <div style={s.emptyDetail}>
                <div style={s.emptyIcon}>📅</div>
                <div style={s.emptyTitle}>Select a request</div>
                <div style={s.emptySub}>Click a leave request to review and action it</div>
              </div>
            ) : (
              <>
                <div style={s.detailHeader}>
                  <h2 style={s.detailTitle}>{selected.employee?.name}</h2>
                  <span style={{ ...s.statusBig, background: STATUS_COLORS[selected.status] + '22', color: STATUS_COLORS[selected.status] }}>
                    {selected.status}
                  </span>
                </div>

                <div style={s.infoGrid}>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>Leave Type</div>
                    <div style={s.infoValue}>{selected.leaveType}</div>
                  </div>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>Duration</div>
                    <div style={s.infoValue}>{selected.totalDays} days</div>
                  </div>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>From</div>
                    <div style={s.infoValue}>{new Date(selected.fromDate).toLocaleDateString()}</div>
                  </div>
                  <div style={s.infoItem}>
                    <div style={s.infoLabel}>To</div>
                    <div style={s.infoValue}>{new Date(selected.toDate).toLocaleDateString()}</div>
                  </div>
                  <div style={{ ...s.infoItem, gridColumn: '1 / -1' }}>
                    <div style={s.infoLabel}>Reason</div>
                    <div style={s.infoValue}>{selected.reason}</div>
                  </div>
                </div>

                {selected.status === 'Pending' && (
                  <div style={s.actionCard}>
                    <div style={s.actionTitle}>Take Action</div>
                    {error && <div style={s.error}>{error}</div>}
                    {success && <div style={s.successMsg}>✓ {success}</div>}
                    <div style={s.field}>
                      <label style={s.label}>Comment (optional)</label>
                      <textarea placeholder="Add a comment or reason..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        style={{ ...s.input, minHeight: 80, resize: 'vertical' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                    <div style={s.actionBtns}>
                      <button style={s.approveBtn} disabled={loading}
                        onClick={() => handleAction('Approved')}>
                        ✓ Approve
                      </button>
                      <button style={s.rejectBtn} disabled={loading}
                        onClick={() => handleAction('Rejected')}>
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                )}

                {selected.status !== 'Pending' && selected.reviewedBy && (
                  <div style={s.reviewedCard}>
                    <div style={s.reviewedTitle}>
                      {selected.status} by {selected.reviewedBy?.name}
                    </div>
                    {selected.reviewComment && (
                      <div style={s.reviewComment}>💬 {selected.reviewComment}</div>
                    )}
                    <div style={s.reviewDate}>
                      {new Date(selected.reviewedAt).toLocaleString()}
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
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 36px', borderBottom: '1px solid var(--border)' },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  countBadge: { background: 'rgba(247,151,30,0.15)', color: '#f7971e', border: '1px solid rgba(247,151,30,0.3)', padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  filterRow: { display: 'flex', gap: 8, padding: '20px 36px 0' },
  filterBtn: { padding: '7px 18px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 20, color: 'var(--text2)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)', transition: 'all 0.15s' },
  filterBtnActive: { background: 'rgba(108,99,255,0.15)', border: '1px solid var(--accent)', color: 'var(--accent)', fontWeight: 600 },
  body: { display: 'flex', flex: 1, padding: '20px 36px', gap: 20 },
  leftCol: { width: 320, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' },
  leaveCard: { padding: '14px 16px', borderRadius: 10, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--bg2)', transition: 'all 0.15s', display: 'flex', flexDirection: 'column', gap: 4 },
  leaveCardActive: { border: '1px solid var(--accent)', background: 'rgba(108,99,255,0.08)' },
  leaveTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  leaveName: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  statusPill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  leaveType: { fontSize: 12, color: 'var(--accent)', fontWeight: 500 },
  leaveDates: { fontSize: 11, color: 'var(--text3)' },
  rightCol: { flex: 1, overflowY: 'auto' },
  emptyDetail: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12 },
  emptyIcon: { fontSize: 40, opacity: 0.15 },
  emptyTitle: { fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text2)' },
  emptySub: { fontSize: 13, color: 'var(--text3)', textAlign: 'center' },
  empty: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  detailTitle: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 },
  statusBig: { padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 },
  infoItem: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 14px' },
  infoLabel: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 },
  infoValue: { fontSize: 13, color: 'var(--text)', fontWeight: 500 },
  actionCard: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px' },
  actionTitle: { fontSize: 13, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  error: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 14 },
  successMsg: { background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)', color: '#43e97b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 16 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%', fontFamily: 'var(--font-body)' },
  actionBtns: { display: 'flex', gap: 10 },
  approveBtn: { background: '#43e97b22', color: '#43e97b', border: '1px solid #43e97b55', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' },
  rejectBtn: { background: '#ff6b6b22', color: '#ff6b6b', border: '1px solid #ff6b6b55', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' },
  reviewedCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px', marginTop: 16 },
  reviewedTitle: { fontSize: 13, color: 'var(--text)', fontWeight: 500, marginBottom: 6 },
  reviewComment: { fontSize: 12, color: 'var(--text3)', fontStyle: 'italic', marginBottom: 4 },
  reviewDate: { fontSize: 11, color: 'var(--text3)' },
};