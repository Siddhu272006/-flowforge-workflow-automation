import { useState, useEffect } from 'react';
import API from '../api/axios';
import Sidebar from '../components/Sidebar';

const STATUS_COLORS = {
  Running: '#4facfe', Completed: '#43e97b',
  Rejected: '#ff6b6b', Cancelled: '#9090a8',
};

export default function MyRequests() {
  const [processes, setProcesses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchProcesses = async () => {
    try {
      const { data } = await API.get('/process');
      setProcesses(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProcesses(); }, []);

  const selectProcess = async (p) => {
    setSelected(p);
    const { data } = await API.get(`/process/${p._id}`);
    setDetail(data);
  };

  const filtered = processes.filter(p => {
    if (filter === 'All') return true;
    return p.status === filter;
  });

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
            <h1 style={s.pageTitle}>My Requests</h1>
            <p style={s.pageSub}>
              {processes.length} request{processes.length !== 1 ? 's' : ''} submitted
            </p>
          </div>
        </header>

        {/* Stats row */}
        <div style={s.statsRow}>
          {[
            { label: 'Running', color: '#4facfe' },
            { label: 'Completed', color: '#43e97b' },
            { label: 'Rejected', color: '#ff6b6b' },
          ].map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: stat.color }}>
                {processes.filter(p => p.status === stat.label).length}
              </div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
          <div style={s.statCard}>
            <div style={{ ...s.statNum, color: '#6c63ff' }}>{processes.length}</div>
            <div style={s.statLabel}>Total</div>
          </div>
        </div>

        {/* Filter tabs */}
        <div style={s.filterRow}>
          {['All', 'Running', 'Completed', 'Rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}>
              {f}
            </button>
          ))}
        </div>

        <div style={s.body}>
          {/* Process list */}
          <div style={s.leftCol}>
            {loading ? (
              <div style={s.emptyList}>Loading...</div>
            ) : filtered.length === 0 ? (
              <div style={s.emptyList}>No {filter} requests</div>
            ) : (
              filtered.map(p => (
                <div key={p._id} onClick={() => selectProcess(p)}
                  style={{
                    ...s.processCard,
                    ...(selected?._id === p._id ? s.processCardActive : {}),
                  }}>
                  <div style={s.processTop}>
                    <span style={s.processName}>{p.workflow?.name}</span>
                    <span style={{
                      ...s.statusPill,
                      background: STATUS_COLORS[p.status] + '22',
                      color: STATUS_COLORS[p.status],
                    }}>
                      {p.status}
                    </span>
                  </div>
                  {p.currentStep && (
                    <div style={s.currentStep}>
                      ⟳ Current: {p.currentStep?.name}
                    </div>
                  )}
                  <div style={s.processDate}>
                    {new Date(p.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Detail panel */}
          <div style={s.rightCol}>
            {!detail ? (
              <div style={s.emptyPanel}>
                <div style={s.emptyPanelIcon}>📄</div>
                <h3 style={s.emptyPanelTitle}>Select a request</h3>
                <p style={s.emptyPanelText}>
                  Click a request to see its progress
                </p>
              </div>
            ) : (
              <>
                <div style={s.detailHeader}>
                  <div>
                    <h2 style={s.detailTitle}>{detail.process.workflow?.name}</h2>
                    <div style={s.detailDate}>
                      Submitted {new Date(detail.process.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span style={{
                    ...s.statusBig,
                    background: STATUS_COLORS[detail.process.status] + '22',
                    color: STATUS_COLORS[detail.process.status],
                  }}>
                    {detail.process.status}
                  </span>
                </div>

                {/* Request data */}
                {Object.keys(detail.process.data || {}).length > 0 && (
                  <div style={s.dataCard}>
                    <div style={s.dataTitle}>Your Request Data</div>
                    <div style={s.dataGrid}>
                      {Object.entries(detail.process.data).map(([key, val]) => (
                        <div key={key} style={s.dataItem}>
                          <div style={s.dataKey}>{key}</div>
                          <div style={s.dataVal}>{String(val)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step progress */}
                <div style={s.stepsSection}>
                  <div style={s.sectionLabel}>Progress</div>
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
                        <div style={s.stepLeft}>
                          <div style={{
                            ...s.stepCircle,
                            background: isDone ? '#43e97b22'
                              : isRejected ? '#ff6b6b22'
                              : isCurrent ? '#6c63ff22'
                              : 'var(--bg3)',
                            border: `1px solid ${isDone ? '#43e97b'
                              : isRejected ? '#ff6b6b'
                              : isCurrent ? '#6c63ff'
                              : 'var(--border)'}`,
                            color: isDone ? '#43e97b'
                              : isRejected ? '#ff6b6b'
                              : isCurrent ? '#6c63ff'
                              : 'var(--text3)',
                          }}>
                            {isDone ? '✓' : isRejected ? '✕' : step.stepNumber}
                          </div>
                          {i < detail.allSteps.length - 1 && (
                            <div style={{
                              ...s.stepLine,
                              background: isDone ? '#43e97b44' : 'var(--border)',
                            }} />
                          )}
                        </div>
                        <div style={s.stepInfo}>
                          <div style={s.stepName}>{step.name}</div>
                          <span style={{
                            ...s.rolePill,
                            background: ROLE_COLORS[step.assignedRole] + '18',
                            color: ROLE_COLORS[step.assignedRole],
                          }}>
                            {step.assignedRole}
                          </span>
                          {isCurrent && (
                            <span style={s.currentBadge}>⟳ In Progress</span>
                          )}
                          {task?.completedBy && (
                            <span style={s.completedBy}>
                              ✓ by {task.completedBy?.name}
                            </span>
                          )}
                          {task?.comment && (
                            <div style={s.taskComment}>💬 {task.comment}</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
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
  filterRow: { display: 'flex', gap: 8, padding: '20px 36px 0' },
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
  leftCol: {
    width: 300, display: 'flex', flexDirection: 'column',
    gap: 8, overflowY: 'auto',
  },
  emptyList: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  processCard: {
    padding: '14px 16px', borderRadius: 10,
    border: '1px solid var(--border)', cursor: 'pointer',
    background: 'var(--bg2)', transition: 'all 0.15s',
    display: 'flex', flexDirection: 'column', gap: 5,
  },
  processCardActive: {
    border: '1px solid var(--accent)',
    background: 'rgba(108,99,255,0.08)',
  },
  processTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', gap: 8,
  },
  processName: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  statusPill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  currentStep: { fontSize: 11, color: 'var(--accent)' },
  processDate: { fontSize: 11, color: 'var(--text3)' },
  rightCol: { flex: 1, overflowY: 'auto' },
  emptyPanel: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    height: '60vh', gap: 12,
  },
  emptyPanelIcon: { fontSize: 40, opacity: 0.1 },
  emptyPanelTitle: {
    fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text2)',
  },
  emptyPanelText: { fontSize: 13, color: 'var(--text3)', textAlign: 'center' },
  detailHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  detailTitle: {
    fontFamily: 'var(--font-display)', fontSize: 22,
    fontWeight: 700, marginBottom: 6,
  },
  detailDate: { fontSize: 12, color: 'var(--text3)' },
  statusBig: { padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  dataCard: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '16px 18px', marginBottom: 24,
  },
  dataTitle: {
    fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase',
    letterSpacing: '0.08em', marginBottom: 12,
  },
  dataGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  dataItem: {
    background: 'var(--bg3)', borderRadius: 8,
    padding: '10px 14px',
  },
  dataKey: {
    fontSize: 11, color: 'var(--text3)',
    textTransform: 'capitalize', marginBottom: 4,
  },
  dataVal: { fontSize: 13, color: 'var(--text)', fontWeight: 500 },
  stepsSection: { marginBottom: 28 },
  sectionLabel: {
    fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase',
    letterSpacing: '0.1em', marginBottom: 16,
  },
  stepRow: {
    display: 'flex', alignItems: 'flex-start',
    gap: 14, position: 'relative',
  },
  stepLeft: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', flexShrink: 0,
  },
  stepCircle: {
    width: 32, height: 32, borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, fontWeight: 700, zIndex: 1,
  },
  stepLine: { width: 1, height: 24, margin: '4px 0' },
  stepInfo: { flex: 1, paddingBottom: 20, paddingTop: 6 },
  stepName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 4 },
  rolePill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  currentBadge: {
    fontSize: 11, color: 'var(--accent)',
    marginLeft: 8, fontWeight: 500,
  },
  completedBy: { fontSize: 11, color: '#43e97b', marginLeft: 8 },
  taskComment: {
    fontSize: 12, color: 'var(--text3)',
    marginTop: 6, fontStyle: 'italic',
  },
};