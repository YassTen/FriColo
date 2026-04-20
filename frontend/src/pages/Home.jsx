import { useState, useEffect } from 'react';
import { useProductStore } from '../store';
import Scene3D from '../components/3d/Scene3D';
import AddProductSheet from '../components/AddProductSheet';
import ReceiptScanner from '../components/ReceiptScanner';
import SmartBanner from '../components/SmartBanner';

export default function HomeScreen() {
  const { products, stats, loading, fetch, consume } = useProductStore();
  const [mode, setMode] = useState('fridge'); // 'fridge' | 'cupboard'
  const [showAdd, setShowAdd] = useState(false);
  const [showScan, setShowScan] = useState(false);

  useEffect(() => { fetch(); }, []);

  const level = mode === 'fridge' ? (stats?.fridge?.level ?? 0) : (stats?.cupboard?.level ?? 0);
  const count = mode === 'fridge' ? (stats?.fridge?.count ?? 0) : (stats?.cupboard?.count ?? 0);

  const levelLabel = ['😱 Vide', '🙂 Correct', '🤩 Plein'][level];
  const levelColor = ['var(--danger)', 'var(--accent)', 'var(--secondary)'][level];
  const fillPct = Math.min(100, (count / 15) * 100);

  const recentProducts = products
    .filter(p => mode === 'cupboard' ? ['cupboard', 'household'].includes(p.category) : p.category === mode)
    .slice(0, 6);

  const stateDescriptions = {
    fridge: ['Frigo cassé, rouillé... 👻', 'Frigo standard, ça va 😌', 'Frigo américain premium ✨'],
    cupboard: ['Placard poussiéreux 🕸️', 'Placard bien rangé 📦', 'Armoire somptueuse 👑'],
  };

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 'var(--nav-h)' }}>
      {/* Header */}
      <div className="page-header" style={{ paddingBottom: 8 }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {mode === 'fridge' ? '❄️ Frigo' : '🗃️ Placard'}
            </h2>
            <p style={{ fontSize: '0.8rem', marginTop: 2 }}>{stateDescriptions[mode][level]}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 700, color: levelColor }}>{levelLabel}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{count} produit{count !== 1 ? 's' : ''}</div>
          </div>
        </div>

        {/* Fill bar */}
        <div className="fill-bar-wrap" style={{ marginTop: 12 }}>
          <div className="fill-bar" style={{ width: `${fillPct}%`, background: `linear-gradient(90deg, ${levelColor}, ${levelColor}aa)` }} />
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2 items-center justify-center" style={{ padding: '8px 16px' }}>
        {['fridge', 'cupboard'].map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`btn btn-sm ${mode === m ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
          >
            {m === 'fridge' ? '❄️ Frigo' : '🗃️ Placard'}
          </button>
        ))}
      </div>

      {/* 3D Scene */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {loading && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
            <div className="spinner" />
          </div>
        )}
        <Scene3D mode={mode} level={level} products={products} />
        <SmartBanner />
      </div>

      {/* Recent products */}
      {recentProducts.length > 0 && (
        <div style={{ padding: '8px 16px' }}>
          <div className="section-header" style={{ marginBottom: 8 }}>
            <span className="section-title" style={{ fontSize: '0.85rem' }}>Derniers ajouts</span>
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {recentProducts.map(p => (
              <div key={p.id} className="card" style={{ padding: '8px 12px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="avatar" style={{ width: 28, height: 28, background: p.added_by_color || '#6C5CE7', fontSize: '0.7rem' }}>
                  {p.added_by_name?.[0] || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                    {p.category === 'household' && '🧽 '}
                    {p.name}
                  </div>
                  {p.price > 0 && <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{p.price.toFixed(2)}€</div>}
                </div>
                <button 
                  onClick={() => consume(p.id)}
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Marquer comme terminé"
                >
                  ✅
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FABs */}
      <div style={{ padding: '8px 16px 4px', display: 'flex', gap: '8px' }}>
        <button className="btn btn-secondary w-full btn-lg" onClick={() => setShowAdd(true)} style={{ flex: 1, padding: '0 8px', fontSize: '0.9rem' }}>
          ✏️ Manuel
        </button>
        <button className="btn btn-primary w-full btn-lg" onClick={() => setShowScan(true)} style={{ flex: 2, boxShadow: 'var(--shadow-primary)' }}>
          📸 Scanner un ticket
        </button>
      </div>

      {showAdd && <AddProductSheet onClose={() => setShowAdd(false)} />}
      {showScan && <ReceiptScanner onClose={() => setShowScan(false)} />}
    </div>
  );
}
