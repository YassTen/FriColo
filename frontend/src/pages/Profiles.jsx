import { useEffect } from 'react';
import { useAuthStore, useProductStore } from '../store';

const COLORS = ['#6C5CE7', '#00B894', '#FDCB6E', '#E17055', '#fd79a8', '#0984e3', '#00cec9'];

export default function ProfilesScreen() {
  const { user, members, group, fetchGroup, logout } = useAuthStore();
  const { products, stats, fetch } = useProductStore();

  useEffect(() => { fetchGroup(); fetch(); }, []);

  const getMemberStats = (memberId) => {
    const memberProducts = products.filter(p => p.added_by_id === memberId);
    const total = memberProducts.reduce((a, p) => a + p.price, 0);
    return { count: memberProducts.length, total };
  };

  if (!group) return <NoGroupScreen />;

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h2>👥 {group.name}</h2>
            <p style={{ marginTop: 2, fontSize: '0.82rem' }}>{members.length} colocataire{members.length > 1 ? 's' : ''}</p>
          </div>
          <div className="card" style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Code</span>
            <span className="font-mono" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--accent)', letterSpacing: '0.1em' }}>{group.invite_code}</span>
          </div>
        </div>
      </div>

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Stock overview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>❄️</div>
            <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-light)' }}>{stats?.fridge?.count ?? 0}</div>
            <p style={{ fontSize: '0.78rem' }}>dans le frigo</p>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>🗃️</div>
            <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--secondary)' }}>{stats?.cupboard?.count ?? 0}</div>
            <p style={{ fontSize: '0.78rem' }}>dans le placard</p>
          </div>
        </div>

        {/* Members list */}
        <div>
          <div className="section-header"><span className="section-title">Colocataires</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {members.map(m => {
              const mStats = getMemberStats(m.id);
              const isMe = m.id === user?.id;
              return (
                <div key={m.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, flexDirection: 'row' }}>
                  <div className="avatar" style={{
                    width: 48, height: 48, fontSize: '1.1rem', background: m.color || '#6C5CE7', color: '#fff',
                    border: isMe ? '2px solid var(--primary-light)' : undefined,
                  }}>
                    {m.name?.[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 700, color: 'var(--text)' }}>{m.name}</span>
                      {isMe && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Moi</span>}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 2 }}>
                      {mStats.count} produit{mStats.count !== 1 ? 's' : ''} ajouté{mStats.count !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 700, color: m.color || 'var(--text)' }}>
                    {mStats.total.toFixed(2)}€
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Invite section */}
        <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>🔗</div>
          <h3 style={{ marginBottom: 4 }}>Inviter un colocataire</h3>
          <p style={{ fontSize: '0.82rem', marginBottom: 14 }}>Partage ce code pour qu'ils rejoignent ta coloc</p>
          <div className="font-mono" style={{
            fontSize: '1.8rem', fontWeight: 800, letterSpacing: '0.2em',
            color: 'var(--accent)', padding: '12px', background: 'var(--surface2)',
            borderRadius: 'var(--radius-md)', marginBottom: 12,
          }}>
            {group.invite_code}
          </div>
          <button className="btn btn-secondary w-full btn-sm" onClick={() => {
            navigator.clipboard?.writeText(group.invite_code);
          }}>
            📋 Copier le code
          </button>
        </div>

        {/* Logout */}
        <button className="btn btn-danger w-full" onClick={logout}>Se déconnecter</button>
      </div>
    </div>
  );
}

// GroupSetup is handled by App.jsx router guard
