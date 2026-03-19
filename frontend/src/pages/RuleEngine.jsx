import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const OPERATORS = [
  { value: 'greaterThan', label: '> Greater than' },
  { value: 'lessThan',    label: '< Less than' },
  { value: 'equals',      label: '= Equals' },
  { value: 'notEquals',   label: '≠ Not equals' },
  { value: 'contains',    label: '⊃ Contains' },
];

const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

export default function RuleEngine() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState([]);
  const [selectedWF, setSelectedWF] = useState(null);
  const [steps, setSteps] = useState([]);
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState({
    name: '', field: '', operator: 'greaterThan', value: '', targetStep: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/workflows').then(r => setWorkflows(r.data)).catch(console.error);
  }, []);

  const selectWorkflow = async (wf) => {
    setSelectedWF(wf);
    const [stepsRes, rulesRes] = await Promise.all([
      API.get(`/workflows/${wf._id}`),
      API.get(`/rules/workflow/${wf._id}`),
    ]);
    setSteps(stepsRes.data.steps);
    setRules(rulesRes.data);
    setForm(f => ({ ...f, targetStep: '' }));
  };

  const createRule = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await API.post('/rules', { ...form, workflow: selectedWF._id });
      const rulesRes = await API.get(`/rules/workflow/${selectedWF._id}`);
      setRules(rulesRes.data);
      setForm({ name: '', field: '', operator: 'greaterThan', value: '', targetStep: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create rule');
    } finally { setLoading(false); }
  };

  const deleteRule = async id => {
    await API.delete(`/rules/${id}`);
    setRules(rules.filter(r => r._id !== id));
  };

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Rule Engine</h1>
            <p style={s.pageSub}>Define conditions that control workflow routing</p>
          </div>
        </header>

        <div style={s.body}>
          <div style={s.leftCol}>
            <div style={s.sectionLabel}>Select Workflow</div>
            {workflows.length === 0 ? (
              <div style={s.emptyList}>No workflows yet</div>
            ) : (
              workflows.map(wf => (
                <div key={wf._id} onClick={() => selectWorkflow(wf)}
                  style={{ ...s.wfCard, ...(selectedWF?._id === wf._id ? s.wfCardActive : {}) }}>
                  <div style={s.wfDot} />
                  <div>
                    <div style={s.wfName}>{wf.name}</div>
                    {wf.description && <div style={s.wfMeta}>{wf.description}</div>}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={s.rightCol}>
            {!selectedWF ? (
              <div style={s.empty}>
                <div style={s.emptyIcon}>⚙</div>
                <div style={s.emptyTitle}>Select a workflow</div>
                <div style={s.emptySub}>Choose a workflow to manage its rules</div>
              </div>
            ) : (
              <>
                <div style={s.panelHeader}>
                  <h2 style={s.panelTitle}>{selectedWF.name}</h2>
                  <span style={s.ruleCount}>
                    {rules.length} rule{rules.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {rules.length > 0 && (
                  <div style={s.ruleList}>
                    {rules.map(rule => (
                      <div key={rule._id} style={s.ruleCard}>
                        <div style={s.ruleTop}>
                          <div style={s.ruleName}>{rule.name}</div>
                          <button onClick={() => deleteRule(rule._id)} style={s.deleteBtn}
                            onMouseEnter={e => e.target.style.color = '#ff6b6b'}
                            onMouseLeave={e => e.target.style.color = 'var(--text3)'}>✕</button>
                        </div>
                        <div style={s.ruleCondition}>
                          <span style={s.ruleTag}>IF</span>
                          <span style={s.ruleCode}>{rule.field}</span>
                          <span style={s.ruleOp}>
                            {OPERATORS.find(o => o.value === rule.operator)?.label}
                          </span>
                          <span style={s.ruleCode}>{rule.value}</span>
                          <span style={s.ruleTag}>→</span>
                          <span style={{
                            ...s.rolePill,
                            background: ROLE_COLORS[rule.targetStep?.assignedRole] + '22',
                            color: ROLE_COLORS[rule.targetStep?.assignedRole],
                          }}>
                            Step {rule.targetStep?.stepNumber}: {rule.targetStep?.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={s.formCard}>
                  <div style={s.formTitle}>Add New Rule</div>
                  {error && <div style={s.error}>{error}</div>}
                  <form onSubmit={createRule} style={s.form}>
                    <div style={s.formRow}>
                      <div style={s.field}>
                        <label style={s.label}>Rule name</label>
                        <input placeholder="e.g. High Value Request"
                          value={form.name} required
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          style={s.input}
                          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                      </div>
                      <div style={s.field}>
                        <label style={s.label}>Field to check</label>
                        <input placeholder="e.g. amount, priority"
                          value={form.field} required
                          onChange={e => setForm({ ...form, field: e.target.value })}
                          style={s.input}
                          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                      </div>
                    </div>
                    <div style={s.formRow}>
                      <div style={s.field}>
                        <label style={s.label}>Operator</label>
                        <select value={form.operator}
                          onChange={e => setForm({ ...form, operator: e.target.value })}
                          style={s.input}>
                          {OPERATORS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div style={s.field}>
                        <label style={s.label}>Value</label>
                        <input placeholder="e.g. 10000"
                          value={form.value} required
                          onChange={e => setForm({ ...form, value: e.target.value })}
                          style={s.input}
                          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                      </div>
                    </div>
                    <div style={s.field}>
                      <label style={s.label}>Jump to step</label>
                      <select value={form.targetStep} required
                        onChange={e => setForm({ ...form, targetStep: e.target.value })}
                        style={s.input}>
                        <option value="">Select target step...</option>
                        {steps.map(st => (
                          <option key={st._id} value={st._id}>
                            Step {st.stepNumber}: {st.name} ({st.assignedRole})
                          </option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" disabled={loading} style={s.primaryBtn}>
                      {loading ? 'Saving...' : '+ Add Rule'}
                    </button>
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
  main: { marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 36px', borderBottom: '1px solid var(--border)' },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  body: { display: 'flex', flex: 1 },
  leftCol: { width: 280, borderRight: '1px solid var(--border)', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 8 },
  sectionLabel: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 },
  emptyList: { fontSize: 13, color: 'var(--text3)', padding: '20px 0' },
  wfCard: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)', cursor: 'pointer', background: 'var(--bg2)', transition: 'all 0.15s' },
  wfCardActive: { border: '1px solid var(--accent)', background: 'rgba(108,99,255,0.08)' },
  wfDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 4, flexShrink: 0 },
  wfName: { fontSize: 13, fontWeight: 500, color: 'var(--text)' },
  wfMeta: { fontSize: 11, color: 'var(--text3)', marginTop: 2 },
  rightCol: { flex: 1, padding: '28px 36px', overflowY: 'auto' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12 },
  emptyIcon: { fontSize: 40, opacity: 0.15 },
  emptyTitle: { fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text2)' },
  emptySub: { fontSize: 13, color: 'var(--text3)' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  panelTitle: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 },
  ruleCount: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 20, padding: '4px 14px', fontSize: 12, color: 'var(--text2)' },
  ruleList: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 },
  ruleCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px' },
  ruleTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  ruleName: { fontSize: 13, fontWeight: 600, color: 'var(--text)' },
  deleteBtn: { background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 13, padding: 4, transition: 'color 0.15s' },
  ruleCondition: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  ruleTag: { fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  ruleCode: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 8px', fontSize: 12, color: 'var(--accent)', fontFamily: 'monospace' },
  ruleOp: { fontSize: 12, color: 'var(--text2)' },
  rolePill: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  formCard: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px' },
  formTitle: { fontSize: 13, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  error: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 14 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%' },
  primaryBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', alignSelf: 'flex-start', boxShadow: 'var(--shadow-accent)' },
};