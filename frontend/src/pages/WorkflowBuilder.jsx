import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const ROLES = ['Admin', 'Manager', 'Reviewer', 'Employee'];
const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

export default function WorkflowBuilder() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [steps, setSteps] = useState([]);
  const [users, setUsers] = useState([]);
  const [newWF, setNewWF] = useState({ name: '', description: '' });
  const [newStep, setNewStep] = useState({
    name: '', description: '', assignedRole: 'Employee', assignedTo: ''
  });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchWorkflows = async () => {
    try {
      const { data } = await API.get('/workflows');
      setWorkflows(data);
    } catch (err) { console.error(err); }
  };

  const fetchSteps = async (id) => {
    try {
      const { data } = await API.get(`/workflows/${id}`);
      setSelected(data.workflow);
      setSteps(data.steps);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchWorkflows();
    if (user?.role === 'Admin') {
      API.get('/auth/users').then(r => setUsers(r.data)).catch(() => {});
    }
  }, []);

  const createWorkflow = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/workflows', newWF);
      setNewWF({ name: '', description: '' });
      setCreating(false);
      await fetchWorkflows();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const addStep = async e => {
    e.preventDefault();
    try {
      const payload = {
        name: newStep.name,
        description: newStep.description,
        assignedRole: newStep.assignedRole,
        assignedTo: newStep.assignedTo || undefined,
      };
      await API.post(`/workflows/${selected._id}/steps`, payload);
      setNewStep({ name: '', description: '', assignedRole: 'Employee', assignedTo: '' });
      await fetchSteps(selected._id);
    } catch (err) { console.error(err); }
  };

  const deleteStep = async stepId => {
    try {
      await API.delete(`/workflows/${selected._id}/steps/${stepId}`);
      await fetchSteps(selected._id);
    } catch (err) { console.error(err); }
  };

  const filteredUsers = users.filter(u => u.role === newStep.assignedRole);

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Workflow Designer</h1>
            <p style={s.pageSubtitle}>
              {workflows.length} workflow{workflows.length !== 1 ? 's' : ''} · Admin Only
            </p>
          </div>
          <button style={s.primaryBtn} onClick={() => setCreating(!creating)}>
            {creating ? '✕ Cancel' : '+ New Workflow'}
          </button>
        </header>

        {creating && (
          <div style={s.createCard} className="animate-up">
            <h3 style={s.createTitle}>New Workflow</h3>
            <form onSubmit={createWorkflow} style={s.createForm}>
              <input placeholder="Workflow name e.g. Leave Approval"
                value={newWF.name} required
                onChange={e => setNewWF({ ...newWF, name: e.target.value })}
                style={s.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              <input placeholder="Description (optional)"
                value={newWF.description}
                onChange={e => setNewWF({ ...newWF, description: e.target.value })}
                style={s.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              <button type="submit" disabled={loading} style={s.primaryBtn}>
                {loading ? 'Creating...' : 'Create Workflow'}
              </button>
            </form>
          </div>
        )}

        <div style={s.body}>
          <div style={s.wfList}>
            <div style={s.listHeader}>All Workflows</div>
            {workflows.length === 0 ? (
              <div style={s.empty}>
                <div style={s.emptyIcon}>⬡</div>
                <div style={s.emptyText}>No workflows yet</div>
                <div style={s.emptyHint}>Create one to get started</div>
              </div>
            ) : (
              workflows.map((wf, i) => (
                <div key={wf._id} onClick={() => fetchSteps(wf._id)}
                  className="animate-up"
                  style={{
                    ...s.wfCard,
                    ...(selected?._id === wf._id ? s.wfCardActive : {}),
                    animationDelay: `${i * 0.05}s`,
                  }}>
                  <div style={s.wfCardInner}>
                    <div style={s.wfDot} />
                    <div>
                      <div style={s.wfName}>{wf.name}</div>
                      {wf.description && <div style={s.wfDesc}>{wf.description}</div>}
                      <div style={s.wfMeta}>by {wf.createdBy?.name}</div>
                    </div>
                  </div>
                  <div style={s.wfArrow}>→</div>
                </div>
              ))
            )}
          </div>

          <div style={s.stepPanel}>
            {!selected ? (
              <div style={s.emptyPanel}>
                <div style={s.emptyPanelIcon}>⬡</div>
                <h3 style={s.emptyPanelTitle}>Select a workflow</h3>
                <p style={s.emptyPanelText}>Choose a workflow to view and manage its steps</p>
              </div>
            ) : (
              <>
                <div style={s.stepHeader}>
                  <div>
                    <h2 style={s.stepTitle}>{selected.name}</h2>
                    {selected.description && <p style={s.stepDesc}>{selected.description}</p>}
                  </div>
                  <div style={s.stepCount}>{steps.length} step{steps.length !== 1 ? 's' : ''}</div>
                </div>

                <div style={s.timeline}>
                  {steps.length === 0 ? (
                    <div style={s.noSteps}>No steps yet — add one below</div>
                  ) : (
                    steps.map((step, i) => (
                      <div key={step._id} style={s.timelineItem} className="animate-up">
                        <div style={s.timelineLeft}>
                          <div style={{
                            ...s.stepBadge,
                            background: ROLE_COLORS[step.assignedRole] + '22',
                            color: ROLE_COLORS[step.assignedRole],
                            border: `1px solid ${ROLE_COLORS[step.assignedRole]}44`,
                          }}>
                            {step.stepNumber}
                          </div>
                          {i < steps.length - 1 && <div style={s.timelineLine} />}
                        </div>
                        <div style={s.timelineContent}>
                          <div style={s.timelineCard}>
                            <div style={s.timelineCardTop}>
                              <div>
                                <div style={s.timelineName}>{step.name}</div>
                                {step.description && (
                                  <div style={s.timelineSubDesc}>{step.description}</div>
                                )}
                                {step.assignedTo && (
                                  <div style={s.assignedTo}>
                                    👤 {step.assignedTo?.name}
                                  </div>
                                )}
                              </div>
                              <div style={s.timelineRight}>
                                <span style={{
                                  ...s.rolePill,
                                  background: ROLE_COLORS[step.assignedRole] + '18',
                                  color: ROLE_COLORS[step.assignedRole],
                                }}>
                                  {step.assignedRole}
                                </span>
                                <button onClick={() => deleteStep(step._id)}
                                  style={s.deleteBtn}
                                  onMouseEnter={e => e.target.style.color = '#ff6b6b'}
                                  onMouseLeave={e => e.target.style.color = 'var(--text3)'}>
                                  ✕
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div style={s.addStepCard}>
                  <div style={s.addStepTitle}>Add Step</div>
                  <form onSubmit={addStep} style={s.addStepForm}>
                    <input placeholder="Step name e.g. Manager Approval"
                      value={newStep.name} required
                      onChange={e => setNewStep({ ...newStep, name: e.target.value })}
                      style={s.input}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    <input placeholder="Description (optional)"
                      value={newStep.description}
                      onChange={e => setNewStep({ ...newStep, description: e.target.value })}
                      style={s.input}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    <div style={s.fieldLabel}>Assign Role</div>
                    <div style={s.roleRow}>
                      {ROLES.map(r => (
                        <button key={r} type="button"
                          onClick={() => setNewStep({ ...newStep, assignedRole: r, assignedTo: '' })}
                          style={{
                            ...s.roleChip,
                            ...(newStep.assignedRole === r ? {
                              background: ROLE_COLORS[r] + '22',
                              color: ROLE_COLORS[r],
                              border: `1px solid ${ROLE_COLORS[r]}55`,
                            } : {}),
                          }}>
                          {r}
                        </button>
                      ))}
                    </div>
                    {filteredUsers.length > 0 && (
                      <>
                        <div style={s.fieldLabel}>Assign to specific person (optional)</div>
                        <select value={newStep.assignedTo}
                          onChange={e => setNewStep({ ...newStep, assignedTo: e.target.value })}
                          style={s.input}>
                          <option value="">Anyone with {newStep.assignedRole} role</option>
                          {filteredUsers.map(u => (
                            <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                          ))}
                        </select>
                      </>
                    )}
                    <button type="submit" style={s.addBtn}>+ Add Step</button>
                  </form>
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
  main: { marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 36px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSubtitle: { fontSize: 13, color: 'var(--text3)' },
  primaryBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'transform 0.15s', boxShadow: 'var(--shadow-accent)', fontFamily: 'var(--font-body)' },
  createCard: { margin: '24px 36px 0', background: 'var(--bg3)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 12, padding: '24px' },
  createTitle: { fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text)' },
  createForm: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' },
  body: { display: 'flex', flex: 1 },
  wfList: { width: 300, borderRight: '1px solid var(--border)', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' },
  listHeader: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, padding: '0 4px' },
  wfCard: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: 10, border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.15s', background: 'var(--bg2)' },
  wfCardActive: { border: '1px solid var(--accent)', background: 'rgba(108,99,255,0.08)' },
  wfCardInner: { display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 },
  wfDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 5, flexShrink: 0 },
  wfName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 3 },
  wfDesc: { fontSize: 11, color: 'var(--text3)', marginBottom: 4 },
  wfMeta: { fontSize: 11, color: 'var(--text3)' },
  wfArrow: { color: 'var(--text3)', fontSize: 14 },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px', gap: 8 },
  emptyIcon: { fontSize: 32, opacity: 0.2 },
  emptyText: { fontSize: 13, color: 'var(--text2)', fontWeight: 500 },
  emptyHint: { fontSize: 12, color: 'var(--text3)' },
  stepPanel: { flex: 1, padding: '28px 36px', overflowY: 'auto' },
  emptyPanel: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12 },
  emptyPanelIcon: { fontSize: 48, opacity: 0.1 },
  emptyPanelTitle: { fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text2)' },
  emptyPanelText: { fontSize: 13, color: 'var(--text3)', textAlign: 'center', maxWidth: 280 },
  stepHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 },
  stepTitle: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 6 },
  stepDesc: { fontSize: 13, color: 'var(--text3)' },
  stepCount: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 20, padding: '4px 14px', fontSize: 12, color: 'var(--text2)' },
  timeline: { display: 'flex', flexDirection: 'column', marginBottom: 32 },
  timelineItem: { display: 'flex', gap: 16 },
  timelineLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 },
  stepBadge: { width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 },
  timelineLine: { width: 1, flex: 1, background: 'var(--border)', margin: '4px 0', minHeight: 20 },
  timelineContent: { flex: 1, paddingBottom: 16 },
  timelineCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' },
  timelineCardTop: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  timelineName: { fontSize: 14, fontWeight: 500, color: 'var(--text)', marginBottom: 3 },
  timelineSubDesc: { fontSize: 12, color: 'var(--text3)' },
  assignedTo: { fontSize: 11, color: 'var(--accent)', marginTop: 4 },
  timelineRight: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  rolePill: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' },
  deleteBtn: { background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 13, padding: 4, transition: 'color 0.15s' },
  noSteps: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  addStepCard: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px' },
  addStepTitle: { fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' },
  addStepForm: { display: 'flex', flexDirection: 'column', gap: 12 },
  fieldLabel: { fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 4 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%' },
  roleRow: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 },
  roleChip: { padding: '6px 14px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 20, color: 'var(--text3)', fontSize: 12, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--font-body)' },
  addBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', alignSelf: 'flex-start', transition: 'opacity 0.15s' },
};