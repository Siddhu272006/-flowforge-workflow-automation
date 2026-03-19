import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLES = ['Admin', 'Manager', 'Reviewer', 'Employee'];

const ROLE_DESC = {
  Admin: 'Full system access',
  Manager: 'Approve & manage workflows',
  Reviewer: 'Review and comment on tasks',
  Employee: 'Submit and track requests',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Employee' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.role);
if (data.role === 'Admin') {
  navigate('/workflows');
} else {
  navigate('/tasks');
}
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.leftPanel}>
        <div style={styles.brand}>
          <div style={styles.logo}>⚡</div>
          <span style={styles.brandName}>FlowForge</span>
        </div>
        <div style={styles.heroText}>
          <h1 style={styles.heroH1}>Join your<br/>team's flow.</h1>
          <p style={styles.heroSub}>Set up your account in seconds. Choose your role and start collaborating.</p>
        </div>
        <div style={styles.roleList}>
          {ROLES.map(r => (
            <div key={r} style={{
              ...styles.roleItem,
              ...(form.role === r ? styles.roleItemActive : {}),
            }}>
              <span style={styles.roleDot} />
              <div>
                <div style={styles.roleName}>{r}</div>
                <div style={styles.roleDesc}>{ROLE_DESC[r]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.card} className="animate-up">
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>Create account</h2>
            <p style={styles.cardSub}>Free forever. No credit card needed.</p>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Full name</label>
              <input name="name" type="text" placeholder="John Smith"
                value={form.name} onChange={handleChange} required
                style={styles.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Email address</label>
              <input name="email" type="email" placeholder="you@company.com"
                value={form.email} onChange={handleChange} required
                style={styles.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input name="password" type="password" placeholder="Min. 6 characters"
                value={form.password} onChange={handleChange} required
                style={styles.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Your role</label>
              <div style={styles.roleGrid}>
                {ROLES.map(r => (
                  <button key={r} type="button"
                    onClick={() => setForm({ ...form, role: r })}
                    style={{
                      ...styles.roleBtn,
                      ...(form.role === r ? styles.roleBtnActive : {}),
                    }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} style={styles.btn}
              onMouseEnter={e => e.target.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
              {loading ? 'Creating account...' : 'Create account →'}
            </button>
          </form>

          <p style={styles.switchText}>
            Already have an account?{' '}
            <Link to="/login" style={styles.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  leftPanel: {
    flex: 1, background: 'linear-gradient(135deg, #0d0d1a 0%, #111128 100%)',
    padding: '48px 56px', display: 'flex', flexDirection: 'column',
    justifyContent: 'space-between', borderRight: '1px solid var(--border)',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 12 },
  logo: {
    width: 40, height: 40, background: 'var(--accent)',
    borderRadius: 10, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: 18,
  },
  brandName: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 },
  heroText: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  heroH1: {
    fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 800,
    lineHeight: 1.1, marginBottom: 20,
  },
  heroSub: { fontSize: 15, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 300 },
  roleList: { display: 'flex', flexDirection: 'column', gap: 12 },
  roleItem: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid transparent', transition: 'all 0.2s',
  },
  roleItemActive: {
    background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)',
  },
  roleDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'var(--accent)', flexShrink: 0,
  },
  roleName: { fontSize: 13, fontWeight: 600, color: 'var(--text)' },
  roleDesc: { fontSize: 11, color: 'var(--text3)', marginTop: 2 },
  rightPanel: {
    width: 480, display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: 48, background: 'var(--bg)',
  },
  card: { width: '100%', maxWidth: 380 },
  cardHeader: { marginBottom: 28 },
  cardTitle: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 8 },
  cardSub: { color: 'var(--text2)', fontSize: 14 },
  error: {
    background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)',
    color: '#ff6b6b', padding: '12px 16px', borderRadius: 8,
    fontSize: 13, marginBottom: 20,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 24 },
  field: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { fontSize: 13, color: 'var(--text2)', fontWeight: 500 },
  input: {
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '12px 16px', color: 'var(--text)',
    fontSize: 14, outline: 'none', transition: 'border-color 0.2s',
  },
  roleGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
  roleBtn: {
    padding: '10px', background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 8, color: 'var(--text2)', fontSize: 13,
    cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--font-body)',
  },
  roleBtnActive: {
    background: 'rgba(108,99,255,0.15)', border: '1px solid var(--accent)',
    color: 'var(--accent)', fontWeight: 600,
  },
  btn: {
    background: 'var(--accent)', color: '#fff', border: 'none',
    borderRadius: 8, padding: '14px 24px', fontSize: 15,
    fontWeight: 600, cursor: 'pointer', transition: 'transform 0.15s',
    boxShadow: 'var(--shadow-accent)', marginTop: 4,
  },
  switchText: { textAlign: 'center', fontSize: 13, color: 'var(--text3)' },
  link: { color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 },
};