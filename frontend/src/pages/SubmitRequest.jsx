import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

export default function SubmitRequest() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [fields, setFields] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/workflows/published/list')
      .then(r => setWorkflows(r.data))
      .catch(console.error);
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await API.post('/process/start', {
        workflowId: selected._id,
        data: fields,
      });
      setSuccess(`Request submitted successfully for "${selected.name}"!`);
      setSelected(null);
      setFields({});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request');
    } finally { setLoading(false); }
  };

  const commonFields = [
    { key: 'amount', label: 'Amount (if applicable)', placeholder: 'e.g. 5000', type: 'number' },
    { key: 'department', label: 'Department', placeholder: 'e.g. Engineering', type: 'text' },
    { key: 'priority', label: 'Priority', placeholder: 'e.g. High, Medium, Low', type: 'text' },
    { key: 'description', label: 'Description', placeholder: 'Describe your request...', type: 'textarea' },
  ];

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Submit Request</h1>
            <p style={s.pageSub}>
              Choose a workflow and submit your request
            </p>
          </div>
        </header>

        <div style={s.body}>
          {/* Workflow list */}
          <div style={s.leftCol}>
            <div style={s.sectionLabel}>Available Workflows</div>
            {workflows.length === 0 ? (
              <div style={s.empty}>
                <div style={s.emptyIcon}>⬡</div>
                <div style={s.emptyTitle}>No workflows available</div>
                <div style={s.emptySub}>Ask your Admin to create workflows</div>
              </div>
            ) : (
              workflows.map(wf => (
                <div key={wf._id}
                  onClick={() => { setSelected(wf); setFields({}); setSuccess(''); setError(''); }}
                  style={{
                    ...s.wfCard,
                    ...(selected?._id === wf._id ? s.wfCardActive : {}),
                  }}>
                  <div style={s.wfIcon}>⬡</div>
                  <div>
                    <div style={s.wfName}>{wf.name}</div>
                    {wf.description && (
                      <div style={s.wfDesc}>{wf.description}</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Request form */}
          <div style={s.rightCol}>
            {!selected ? (
              <div style={s.emptyPanel}>
                <div style={s.emptyPanelIcon}>+</div>
                <h3 style={s.emptyPanelTitle}>Select a workflow</h3>
                <p style={s.emptyPanelText}>
                  Choose a workflow from the left to submit your request
                </p>
              </div>
            ) : (
              <>
                <div style={s.formHeader}>
                  <h2 style={s.formTitle}>{selected.name}</h2>
                  {selected.description && (
                    <p style={s.formDesc}>{selected.description}</p>
                  )}
                </div>

                {error && <div style={s.error}>{error}</div>}
                {success && (
                  <div style={s.successMsg}>
                    <div style={s.successIcon}>✓</div>
                    <div>
                      <div style={s.successTitle}>Request Submitted!</div>
                      <div style={s.successText}>{success}</div>
                    </div>
                  </div>
                )}

                {!success && (
                  <form onSubmit={handleSubmit} style={s.form}>
                    <div style={s.formNote}>
                      Fill in the relevant fields below. These values will be used
                      by the rule engine to route your request correctly.
                    </div>

                    {commonFields.map(field => (
                      <div key={field.key} style={s.field}>
                        <label style={s.label}>{field.label}</label>
                        {field.type === 'textarea' ? (
                          <textarea
                            placeholder={field.placeholder}
                            value={fields[field.key] || ''}
                            onChange={e => setFields({ ...fields, [field.key]: e.target.value })}
                            style={{ ...s.input, minHeight: 80, resize: 'vertical' }}
                            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                            onBlur={e => e.target.style.borderColor = 'var(--border)'}
                          />
                        ) : (
                          <input
                            type={field.type}
                            placeholder={field.placeholder}
                            value={fields[field.key] || ''}
                            onChange={e => setFields({
                              ...fields,
                              [field.key]: field.type === 'number'
                                ? Number(e.target.value)
                                : e.target.value
                            })}
                            style={s.input}
                            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                            onBlur={e => e.target.style.borderColor = 'var(--border)'}
                          />
                        )}
                      </div>
                    ))}

                    <div style={s.submitRow}>
                      <button type="submit" disabled={loading} style={s.primaryBtn}>
                        {loading ? 'Submitting...' : '+ Submit Request'}
                      </button>
                      <button type="button"
                        onClick={() => { setSelected(null); setFields({}); }}
                        style={s.cancelBtn}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {success && (
                  <button
                    onClick={() => { setSelected(null); setSuccess(''); setFields({}); }}
                    style={{ ...s.primaryBtn, marginTop: 16 }}>
                    Submit Another Request
                  </button>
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
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 },
  pageSub: { fontSize: 13, color: 'var(--text3)' },
  body: { display: 'flex', flex: 1 },
  leftCol: {
    width: 300, borderRight: '1px solid var(--border)',
    padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 8,
    overflowY: 'auto',
  },
  sectionLabel: {
    fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase',
    letterSpacing: '0.1em', marginBottom: 8,
  },
  empty: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', padding: '40px 0', gap: 8,
  },
  emptyIcon: { fontSize: 32, opacity: 0.15 },
  emptyTitle: { fontSize: 13, color: 'var(--text2)', fontWeight: 500 },
  emptySub: { fontSize: 12, color: 'var(--text3)', textAlign: 'center' },
  wfCard: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '14px 16px', borderRadius: 10,
    border: '1px solid var(--border)', cursor: 'pointer',
    background: 'var(--bg2)', transition: 'all 0.15s',
  },
  wfCardActive: {
    border: '1px solid var(--accent)',
    background: 'rgba(108,99,255,0.08)',
  },
  wfIcon: { fontSize: 18, color: 'var(--accent)', flexShrink: 0, marginTop: 2 },
  wfName: { fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 4 },
  wfDesc: { fontSize: 11, color: 'var(--text3)', lineHeight: 1.5 },
  rightCol: { flex: 1, padding: '28px 36px', overflowY: 'auto' },
  emptyPanel: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    height: '60vh', gap: 12,
  },
  emptyPanelIcon: { fontSize: 48, opacity: 0.1 },
  emptyPanelTitle: {
    fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text2)',
  },
  emptyPanelText: {
    fontSize: 13, color: 'var(--text3)', textAlign: 'center', maxWidth: 280,
  },
  formHeader: { marginBottom: 24 },
  formTitle: {
    fontFamily: 'var(--font-display)', fontSize: 22,
    fontWeight: 700, marginBottom: 6,
  },
  formDesc: { fontSize: 13, color: 'var(--text3)' },
  error: {
    background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)',
    color: '#ff6b6b', padding: '12px 16px', borderRadius: 8,
    fontSize: 13, marginBottom: 20,
  },
  successMsg: {
    display: 'flex', alignItems: 'flex-start', gap: 16,
    background: 'rgba(67,233,123,0.08)', border: '1px solid rgba(67,233,123,0.3)',
    borderRadius: 12, padding: '20px 24px', marginBottom: 20,
  },
  successIcon: {
    width: 36, height: 36, borderRadius: 8,
    background: '#43e97b22', color: '#43e97b',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18, fontWeight: 700, flexShrink: 0,
  },
  successTitle: { fontSize: 14, fontWeight: 600, color: '#43e97b', marginBottom: 4 },
  successText: { fontSize: 13, color: 'var(--text2)' },
  formNote: {
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '12px 16px', fontSize: 12,
    color: 'var(--text3)', marginBottom: 20, lineHeight: 1.6,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  input: {
    background: 'var(--bg)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '10px 14px', color: 'var(--text)',
    fontSize: 13, outline: 'none', transition: 'border-color 0.2s',
    width: '100%', fontFamily: 'var(--font-body)',
  },
  submitRow: { display: 'flex', gap: 12, marginTop: 8 },
  primaryBtn: {
    background: 'var(--accent)', color: '#fff', border: 'none',
    borderRadius: 8, padding: '11px 24px', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'var(--font-body)',
    boxShadow: 'var(--shadow-accent)',
  },
  cancelBtn: {
    background: 'var(--bg3)', color: 'var(--text2)',
    border: '1px solid var(--border)', borderRadius: 8,
    padding: '11px 20px', fontSize: 13, cursor: 'pointer',
    fontFamily: 'var(--font-body)',
  },
};