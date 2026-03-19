import { useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const ROLE_COLORS = {
  Admin: '#6c63ff', Manager: '#43e97b',
  Reviewer: '#f7971e', Employee: '#4facfe',
};

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  const roleColor = ROLE_COLORS[user?.role];

  const handleProfileUpdate = async e => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await API.put('/auth/profile', { name: form.name });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwError('Passwords do not match');
    }
    if (pwForm.newPassword.length < 6) {
      return setPwError('Password must be at least 6 characters');
    }
    setPwLoading(true); setPwError(''); setPwSuccess('');
    try {
      await API.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwSuccess('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Password change failed');
    } finally { setPwLoading(false); }
  };

  return (
    <div style={s.shell}>
      <Sidebar />
      <main style={s.main}>
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>My Profile</h1>
            <p style={s.pageSub}>Manage your account settings</p>
          </div>
        </header>

        <div style={s.content}>
          {/* Profile card */}
          <div style={s.profileCard}>
            <div style={{ ...s.avatarLarge, background: roleColor }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={s.profileName}>{user?.name}</div>
              <div style={s.profileEmail}>{user?.email}</div>
              <span style={{
                ...s.roleBadge,
                background: roleColor + '22',
                color: roleColor,
                border: `1px solid ${roleColor}44`,
              }}>
                {user?.role}
              </span>
            </div>
          </div>

          <div style={s.twoCol}>
            {/* Edit profile */}
            <div style={s.section}>
              <div style={s.sectionTitle}>Edit Profile</div>
              {error && <div style={s.error}>{error}</div>}
              {success && <div style={s.successMsg}>✓ {success}</div>}
              <form onSubmit={handleProfileUpdate} style={s.form}>
                <div style={s.field}>
                  <label style={s.label}>Full Name</label>
                  <input value={form.name} required
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Email Address</label>
                  <input value={form.email} disabled
                    style={{ ...s.input, opacity: 0.5, cursor: 'not-allowed' }} />
                  <div style={s.hint}>Email cannot be changed</div>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Role</label>
                  <input value={user?.role} disabled
                    style={{ ...s.input, opacity: 0.5, cursor: 'not-allowed' }} />
                  <div style={s.hint}>Role is assigned by Admin</div>
                </div>
                <button type="submit" disabled={loading} style={s.primaryBtn}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            {/* Change password */}
            <div style={s.section}>
              <div style={s.sectionTitle}>Change Password</div>
              {pwError && <div style={s.error}>{pwError}</div>}
              {pwSuccess && <div style={s.successMsg}>✓ {pwSuccess}</div>}
              <form onSubmit={handlePasswordChange} style={s.form}>
                <div style={s.field}>
                  <label style={s.label}>Current Password</label>
                  <input type="password" value={pwForm.currentPassword} required
                    onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>New Password</label>
                  <input type="password" value={pwForm.newPassword} required
                    onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Confirm New Password</label>
                  <input type="password" value={pwForm.confirmPassword} required
                    onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                    style={s.input}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <button type="submit" disabled={pwLoading} style={s.primaryBtn}>
                  {pwLoading ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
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
  content: { padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: 24 },
  profileCard: { display: 'flex', alignItems: 'center', gap: 20, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px' },
  avatarLarge: { width: 64, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, color: '#fff', flexShrink: 0 },
  profileName: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 4 },
  profileEmail: { fontSize: 13, color: 'var(--text3)', marginBottom: 8 },
  roleBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  section: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '24px' },
  sectionTitle: { fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: '0.06em' },
  error: { background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  successMsg: { background: 'rgba(67,233,123,0.1)', border: '1px solid rgba(67,233,123,0.3)', color: '#43e97b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  label: { fontSize: 12, color: 'var(--text2)', fontWeight: 500 },
  hint: { fontSize: 11, color: 'var(--text3)', marginTop: 3 },
  input: { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s', width: '100%', fontFamily: 'var(--font-body)' },
  primaryBtn: { background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', boxShadow: 'var(--shadow-accent)' },
};