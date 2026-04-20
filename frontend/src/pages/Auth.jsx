import { useState } from 'react';
import { useAuthStore } from '../store';

const AVATAR_COLORS = ['#6C5CE7', '#00B894', '#FDCB6E', '#E17055', '#fd79a8', '#0984e3', '#00cec9', '#e84393'];

export default function AuthScreen() {
  const [view, setView] = useState('login'); // login | register | group
  const { login, register, user } = useAuthStore();
  const [form, setForm] = useState({ email: '', name: '', password: '', color: '#6C5CE7' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async () => {
    setError(''); setLoading(true);
    try { await login(form.email, form.password); }
    catch (e) { setError(e.response?.data?.error || 'Erreur de connexion'); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    setError(''); setLoading(true);
    try { await register(form.email, form.name, form.password, form.color); }
    catch (e) { setError(e.response?.data?.error || 'Erreur d\'inscription'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100dvh', background: 'var(--gradient-hero)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '24px 20px',
    }}>
      {/* Logo */}
      <div className="text-center anim-fadeInUp" style={{ marginBottom: 40 }}>
        <div style={{ fontSize: '4rem', marginBottom: 8 }} className="anim-float">🛒</div>
        <h1 style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 6 }}>
          FriColo
        </h1>
        <p style={{ fontSize: '0.9rem' }}>La coloc bien organisée ✨</p>
      </div>

      {/* Card */}
      <div className="card anim-fadeInUp" style={{ width: '100%', maxWidth: 400, animationDelay: '0.1s' }}>
        {/* Tabs */}
        <div className="flex gap-2" style={{ marginBottom: 24 }}>
          <button className={`btn ${view === 'login' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setView('login')}>Connexion</button>
          <button className={`btn ${view === 'register' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setView('register')}>Inscription</button>
        </div>

        {error && (
          <div style={{ background: 'rgba(225,112,85,0.15)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 16, color: 'var(--danger-light)', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {view === 'register' && (
            <div className="input-group">
              <label className="input-label">Ton prénom</label>
              <input className="input" placeholder="Ex: Marie" value={form.name} onChange={e => update('name', e.target.value)} />
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Email</label>
            <input className="input" type="email" placeholder="toi@example.com" value={form.email} onChange={e => update('email', e.target.value)} />
          </div>

          <div className="input-group">
            <label className="input-label">Mot de passe</label>
            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => update('password', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (view === 'login' ? handleLogin() : handleRegister())}
            />
          </div>

          {view === 'register' && (
            <div className="input-group">
              <label className="input-label">Ta couleur</label>
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                {AVATAR_COLORS.map(c => (
                  <button key={c} onClick={() => update('color', c)} style={{
                    width: 36, height: 36, borderRadius: '50%', background: c, border: form.color === c ? '3px solid white' : '2px solid transparent',
                    cursor: 'pointer', outline: 'none', boxShadow: form.color === c ? `0 0 0 2px ${c}` : 'none',
                    transition: 'all 0.2s',
                  }} />
                ))}
              </div>
            </div>
          )}

          <button className="btn btn-primary w-full btn-lg" onClick={view === 'login' ? handleLogin : handleRegister} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 22, height: 22, borderWidth: 2 }} /> : view === 'login' ? '→ Se connecter' : '✨ Créer mon compte'}
          </button>
        </div>
      </div>
    </div>
  );
}
