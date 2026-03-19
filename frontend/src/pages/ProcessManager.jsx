import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = {
  Running: '#4facfe', Completed: '#43e97b',
  Rejected: '#ff6b6b', Cancelled: '#9090a8',
};

const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

export default function ProcessManager() {
  const { user } = useAuth();
  const [processes, setProcesses] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState({ workflowId: '', data: '' });
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchAll = async () => {
    try {
      const [pRes, wRes] = await Promise.all([
        API.get('/process'),
        API.get('/workflows'),
      ]);
      setProcesses(pRes.data);
      setWorkflows(wRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAll(); }, []);

  const selectProcess = async (p) => {
    setSelected(p);
    setActionError('');
    const { data } = await API.get(`/process/${p._id}`);
    setDetail(data);
  };

  const startProcess = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      let parsedData = {};
      if (form.data.trim()) parsedData = JSON.parse(form.data);
      await API.post('/process/start', { workflowId: form.workflowId, data: parsedData });
      setForm({ workflowId: '', data: '' });
      setCreating(false);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid JSON or failed to start');
    } finally { setLoading(false); }
  };

  const advance = async (action) => {
    setActionError('');
    try {
      await API.post(`/process/${selected._id}/advance`, { action, comment: '' });
      await fetchAll();
      await selectProcess(selected);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed');
    }
  };

  const canAction = detail?.process?.status === 'Running' &&
    detail?.process?.currentStep &&
    user?.role === detail?.process?.currentStep?.assignedRole;

  const currentStepRole = detail?.process?.currentStep?.assignedRole;

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Process Manager</h1>
            <p style={s.pageSub}>
              {processes.length} process{processes.length !== 1 ? 'es' : ''} total
            </p>
          </div>
          <button style={s.primaryBtn} onClick={() => setCreating(!creating)}>
            {creating ? '✕ Cancel' : '▶ Start Process'}
          </button>
        </header>

        {creating && (
          <div style={s.createCard} className="animate-up">
            <div style={s.createTitle}>Start New Process</div>
            {error && <div style={s.error}>{error}</div>}
            <form onSubmit={startProcess} style={s.createForm}>
              <div style={s.field}>
                <label style={s.label}>Select Workflow</label>
                <select value={form.workflowId} required
                  onChange={e => setForm({ ...form, workflowId: e.target.value })}
                  style={s.input}>
                  <option value="">Choose workflow...</option>
                  {workflows.map(wf => (
                    <option key={wf._id} value={wf._id}>{wf.name}</option>
                  ))}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Process Data (JSON)</label>
                <textarea
                  placeholder='{"amount": 15000, "department": "Engineering"}'
                  value={form.data}
                  onChange={e => setForm({ ...form, data: e.target.value })}
                  style={{ ...s.input, minHeight: 80, resize: 'vertical', fontFamily: 'monospace' }}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <button type="submit" disabled={loading} style={s.primaryBtn}>
                {loading ? 'Starting...' : '▶ Start'}
              </button>
            </form>
          </div>
        )}

        <div style={s.body}>
          <div style={s.leftCol}>
            <div style={s.sectionLabel}>All Processes</div>
            {processes.length === 0 ? (
              <div style={s.emptyList}>No processes yet</div>
            ) : (
              processes.map(p => (
                <div key={p._id} onClick={() => selectProcess(p)}
                  style={{
                    ...s.processCard,
                    ...(selected?._id === p._id ? s.processCardActive : {}),
                  }}>
                  <div style={s.processTop}>
                    <span style={s.processWF}>{p.workflow?.name}</span>
                    <span style={{
                      ...s.statusBadge,
                      background: STATUS_COLORS[p.status] + '22',
                      color: STATUS_COLORS[p.status],
                    }}>{p.status}</span>
                  </div>
                  <div style={s.processMeta}>Started by {p.startedBy?.name}</div>
                  {p.currentStep && (
                    <div style={s.currentStepTag}>⟳ {p.currentStep?.name}</div>
                  )}
                </div>
              ))
            )}
          </div>

          <div style={s.rightCol}>
            {!detail ? (
              <div style={s.empty}>
                <div style={s.emptyIcon}>▶</div>
                <div style={s.emptyTitle}>Select a process</div>
                <div style={s.emptySub}>View progress and take action</div>
              </div>
            ) : (
              <>
                <div style={s.detailHeader}>
                  <div>
                    <h2 style={s.detailTitle}>{detail.process.workflow?.name}</h2>
                    <div style={s.detailMeta}>
                      Started by <strong>{detail.process.startedBy?.name}</strong> ·{' '}
                      {new Date(detail.process.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span style={{
                    ...s.statusBig,
                    background: STATUS_COLORS[detail.process.status] + '22',
                    color: STATUS_COLORS[detail.process.status],
                  }}>{detail.process.status}</span>
                </div>

                {Object.keys(detail.process.data || {}).length > 0 && (
                  <div style={s.dataCard}>
                    <div style={s.dataTitle}>Process Data</div>
                    <pre style={s.dataPre}>
                      {JSON.stringify(detail.process.data, null, 2)}
                    </pre>
                  </div>
                )}

                <div style={s.stepsSection}>
                  <div style={s.sectionLabel}>Step Progress</div>
                  <div style={s.stepsList}>
                    {detail.allSteps.map((step, i) => {
                      const task = detail.tasks.find(
                        t => t.step === step._id || t.step?._id === step._id
                      );
                      const isCurrent =
                        detail.process.currentStep?._id === step._id ||
                        detail.process.currentStep === step._id;
                      const isDone = task?.status === 'Completed';
                      const isRejected = task?.status === 'Rejected';
                      return (
                        <div key={step._id} style={s.stepRow}>
                          <div style={{
                            ...s.stepCircle,
                            background: isDone ? '#43e97b22' : isRejected ? '#ff6b6b22' : isCurrent ? '#6c63ff22' : 'var(--bg3)',
                            border: `1px solid ${isDone ? '#43e97b' : isRejected ? '#ff6b6b' : isCurrent ? '#6c63ff' : 'var(--border)'}`,
                            color: isDone ? '#43e97b' : isRejected ? '#ff6b6b' : isCurrent ? '#6c63ff' : 'var(--text3)',
                          }}>
                            {isDone ? '✓' : isRejected ? '✕' : step.stepNumber}
                          </div>
                          {i < detail.allSteps.length - 1 && (
                            <div style={{ ...s.stepLine, background: isDone ? '#43e97b44' : 'var(--border)' }} />
                          )}
                          <div style={s.stepInfo}>
                            <div style={s.stepName}>{step.name}</div>
                            <span style={{
                              ...s.rolePill,
                              background: ROLE_COLORS[step.assignedRole] + '18',
                              color: ROLE_COLORS[step.assignedRole],
                            }}>{step.assignedRole}</span>
                            {step.assignedTo && (
                              <span style={s.assignedTo}>→ {step.assignedTo?.name}</span>
                            )}
                            {task?.completedBy && (
                              <span style={s.completedBy}>✓ by {task.completedBy?.name}</span>
                            )}
                            {task?.comment && (
                              <div style={s.stepComment}>💬 {task.comment}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {detail.process.status === 'Running' && detail.process.currentStep && (
                  <div style={s.actionBar}>
                    <div>
                      <div style={s.actionLabel}>
                        Current step requires:{' '}
                        <strong style={{ color: ROLE_COLORS[currentStepRole] }}>
                          {currentStepRole}
                        </strong>
                      </div>
                      <div style={s.actionSub}>
                        You are logged in as:{' '}
                        <strong style={{ color: ROLE_COLORS[user?.role] }}>
                          {user?.role}
                        </strong>
                      </div>
                      {actionError && (
                        <div style={s.actionError}>🚫 {actionError}</div>
                      )}
                    </div>
                    {canAction ? (
                      <div style={s.actionBtns}>
                        <button style={s.approveBtn} onClick={() => advance('approve')}>
                          ✓ Approve
                        </button>
                        <button style={s.rejectBtn} onClick={() => advance('reject')}>
                          ✕ Reject
                        </button>
                      </div>
                    ) : (
                      <div style={s.noAccessMsg}>
                        🔒 Only a{' '}
                        <strong style={{ color: ROLE_COLORS[currentStepRole] }}>
                          {currentStepRole}
                        </strong>{' '}
                        can action this step.
                      </div>
                    )}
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
  primaryBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', boxShadow: 'var(--shadow-accent)' },
  createCard: { margin: '24px 36px 0', background: 'var(--bg3)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 12, padding: '24px' },
  createTitle: { fontSize: 14, fontWeight: 600, marginBottom: 16 },
  createForm: { display: 'flex', flexDirection: 'column', gap: 14 },
  error: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 8 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%' },
  body: { display: 'flex', flex: 1 },
  leftCol: { width: 300, borderRight: '1px solid var(--border)', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' },
  sectionLabel: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 },
  emptyList: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  processCard: { padding: '14px 16px', borderRadius: 10, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--bg2)', transition: 'all 0.15s', display: 'flex', flexDirection: 'column', gap: 6 },
  processCardActive: { border: '1px solid var(--accent)', background: 'rgba(108,99,255,0.08)' },
  processTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  processWF: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  statusBadge: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  processMeta: { fontSize: 11, color: 'var(--text3)' },
  currentStepTag: { fontSize: 11, color: 'var(--accent)', marginTop: 2 },
  rightCol: { flex: 1, padding: '28px 36px', overflowY: 'auto' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12 },
  emptyIcon: { fontSize: 40, opacity: 0.15 },
  emptyTitle: { fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text2)' },
  emptySub: { fontSize: 13, color: 'var(--text3)' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  detailTitle: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 6 },
  detailMeta: { fontSize: 13, color: 'var(--text3)' },
  statusBig: { padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  dataCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px', marginBottom: 24 },
  dataTitle: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 },
  dataPre: { fontSize: 12, color: 'var(--accent)', fontFamily: 'monospace', lineHeight: 1.6 },
  stepsSection: { marginBottom: 28 },
  stepsList: { display: 'flex', flexDirection: 'column' },
  stepRow: { display: 'flex', alignItems: 'flex-start', gap: 14, position: 'relative' },
  stepCircle: { width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, zIndex: 1 },
  stepLine: { position: 'absolute', left: 15, top: 32, width: 1, height: 24 },
  stepInfo: { flex: 1, paddingBottom: 20, paddingTop: 6 },
  stepName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 4 },
  rolePill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  assignedTo: { fontSize: 11, color: 'var(--accent)', marginLeft: 8 },
  completedBy: { fontSize: 11, color: '#43e97b', marginLeft: 8 },
  stepComment: { fontSize: 12, color: 'var(--text3)', marginTop: 6, fontStyle: 'italic' },
  actionBar: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  actionLabel: { fontSize: 13, color: 'var(--text2)' },
  actionSub: { fontSize: 12, color: 'var(--text3)', marginTop: 4 },
  actionError: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '8px 12px', borderRadius: 8, fontSize: 12, marginTop: 8 },
  actionBtns: { display: 'flex', gap: 10, flexShrink: 0 },
  approveBtn: { background: '#43e97b22', color: '#43e97b', border: '1px solid #43e97b55', borderRadius: 8, padding: '9px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' },
  rejectBtn: { background: '#ff6b6b22', color: '#ff6b6b', border: '1px solid #ff6b6b55', borderRadius: 8, padding: '9px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' },
  noAccessMsg: { background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)', color: '#ff6b6b', padding: '10px 18px', borderRadius: 8, fontSize: 13, flexShrink: 0 },
};