import { useState } from 'react';
import { useAuthStore } from '../store';

export default function GroupSetup() {
  const { createGroup, joinGroup, logout } = useAuthStore();
  const [mode, setMode] = useState('choose'); // choose | create | join
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    setError(''); setLoading(true);
    try { await createGroup(name.trim()); }
    catch (e) { setError(e.response?.data?.error || 'Erreur'); }
    finally { setLoading(false); }
  };

  const handleJoin = async () => {
    if (!code.trim()) return;
    setError(''); setLoading(true);
    try { await joinGroup(code.trim().toUpperCase()); }
    catch (e) { setError(e.response?.data?.error || 'Code invalide'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100dvh', background: 'var(--gradient-hero)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '24px 20px',
    }}>
      <div className="text-center anim-fadeInUp" style={{ marginBottom: 32 }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }} className="anim-float">🏠</div>
        <h2>Ta colocation</h2>
        <p style={{ marginTop: 6 }}>Crée ou rejoins une coloc pour commencer</p>
      </div>

      {mode === 'choose' && (
        <div className="card anim-scaleIn" style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <button className="btn btn-primary w-full btn-lg" onClick={() => setMode('create')}>
            ✨ Créer une nouvelle coloc
          </button>
          <button className="btn btn-secondary w-full btn-lg" onClick={() => setMode('join')}>
            🔗 Rejoindre avec un code
          </button>
          <button className="btn btn-ghost w-full" onClick={logout}>← Se déconnecter</button>
        </div>
      )}

      {mode === 'create' && (
        <div className="card anim-scaleIn" style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3>✨ Nouvelle coloc</h3>
          {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</div>}
          <div className="input-group">
            <label className="input-label">Nom de ta coloc</label>
            <input className="input" placeholder="Ex: Appart des Mousquetaires" value={name} onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()} />
          </div>
          <button className="btn btn-primary w-full btn-lg" onClick={handleCreate} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Créer la coloc 🚀'}
          </button>
          <button className="btn btn-ghost w-full" onClick={() => setMode('choose')}>← Retour</button>
        </div>
      )}

      {mode === 'join' && (
        <div className="card anim-scaleIn" style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3>🔗 Rejoindre une coloc</h3>
          {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</div>}
          <div className="input-group">
            <label className="input-label">Code d'invitation</label>
            <input className="input font-mono" placeholder="XXXXXX" value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              style={{ letterSpacing: '0.2em', fontSize: '1.2rem', textAlign: 'center' }}
            />
          </div>
          <button className="btn btn-primary w-full btn-lg" onClick={handleJoin} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Rejoindre ✓'}
          </button>
          <button className="btn btn-ghost w-full" onClick={() => setMode('choose')}>← Retour</button>
        </div>
      )}
    </div>
  );
}
