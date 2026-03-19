import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');
  try {
    const data = await login(form.email, form.password);
    // Redirect based on role
    if (data.role === 'Admin') {
      data.role === 'Admin' ? navigate('/workflows') : navigate('/dashboard');
    } else {
      navigate('/tasks');
    }
  } catch (err) {
    setError(err.response?.data?.message || 'Invalid credentials');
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
          <h1 style={styles.heroH1}>Automate.<br/>Approve.<br/>Advance.</h1>
          <p style={styles.heroSub}>Enterprise workflow automation built for teams that move fast.</p>
        </div>
        <div style={styles.stats}>
          {[['8', 'Modules'], ['∞', 'Workflows'], ['100%', 'Role-based']].map(([n, l]) => (
            <div key={l} style={styles.stat}>
              <span style={styles.statNum}>{n}</span>
              <span style={styles.statLabel}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.card} className="animate-up">
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>Welcome back</h2>
            <p style={styles.cardSub}>Sign in to your workspace</p>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Email address</label>
              <input
                name="email" type="email" placeholder="you@company.com"
                value={form.email} onChange={handleChange} required
                style={styles.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                name="password" type="password" placeholder="••••••••"
                value={form.password} onChange={handleChange} required
                style={styles.input}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <button type="submit" disabled={loading} style={styles.btn}
              onMouseEnter={e => e.target.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <p style={styles.switchText}>
            No account?{' '}
            <Link to="/register" style={styles.link}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: 'flex', minHeight: '100vh',
  },
  leftPanel: {
    flex: 1, background: 'linear-gradient(135deg, #0d0d1a 0%, #111128 100%)',
    padding: '48px 56px', display: 'flex', flexDirection: 'column',
    justifyContent: 'space-between', borderRight: '1px solid var(--border)',
    position: 'relative', overflow: 'hidden',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 12 },
  logo: {
    width: 40, height: 40, background: 'var(--accent)',
    borderRadius: 10, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: 18,
  },
  brandName: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--text)' },
  heroText: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  heroH1: {
    fontFamily: 'var(--font-display)', fontSize: 56, fontWeight: 800,
    lineHeight: 1.05, color: 'var(--text)', marginBottom: 20,
  },
  heroSub: { fontSize: 16, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 320 },
  stats: { display: 'flex', gap: 40 },
  stat: { display: 'flex', flexDirection: 'column', gap: 4 },
  statNum: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--accent)' },
  statLabel: { fontSize: 12, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em' },
  rightPanel: {
    width: 480, display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: 48, background: 'var(--bg)',
  },
  card: { width: '100%', maxWidth: 380 },
  cardHeader: { marginBottom: 32 },
  cardTitle: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 8 },
  cardSub: { color: 'var(--text2)', fontSize: 14 },
  error: {
    background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)',
    color: '#ff6b6b', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    fontSize: 13, marginBottom: 20,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 24 },
  field: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { fontSize: 13, color: 'var(--text2)', fontWeight: 500 },
  input: {
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '12px 16px',
    color: 'var(--text)', fontSize: 14, outline: 'none',
    transition: 'border-color 0.2s',
  },
  btn: {
    background: 'var(--accent)', color: '#fff', border: 'none',
    borderRadius: 'var(--radius-sm)', padding: '14px 24px',
    fontSize: 15, fontWeight: 600, cursor: 'pointer',
    transition: 'transform 0.15s, box-shadow 0.15s',
    boxShadow: 'var(--shadow-accent)', marginTop: 4,
  },
  switchText: { textAlign: 'center', fontSize: 13, color: 'var(--text3)' },
  link: { color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 },
};