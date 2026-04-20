import { useEffect, useState } from 'react';
import { useProductStore, useAuthStore } from '../store';

export default function BudgetScreen() {
  const { products, stats, fetch } = useProductStore();
  const { members, fetchGroup } = useAuthStore();

  useEffect(() => { fetch(); fetchGroup(); }, []);

  const budgetStats = stats?.budgetStats || [];
  const totalSpent = budgetStats.reduce((acc, m) => acc + m.total, 0);

  // Last 10 product entries as "receipt history"
  const history = [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 20);

  const avgPerPerson = members.length > 0 ? totalSpent / members.length : 0;

  return (
    <div className="page">
      <div className="page-header">
        <h2>💰 Budget Coloc</h2>
        <p style={{ marginTop: 4 }}>Ce mois-ci · transparent & partagé</p>
      </div>

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Total card */}
        <div className="card glow-primary" style={{ textAlign: 'center', padding: '24px' }}>
          <p style={{ fontSize: '0.82rem', marginBottom: 6 }}>Total dépensé ce mois</p>
          <div className="font-mono" style={{ fontSize: '2.4rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-1px' }}>
            {totalSpent.toFixed(2)}<span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: 4 }}>€</span>
          </div>
          {members.length > 0 && (
            <p style={{ marginTop: 4, fontSize: '0.82rem' }}>
              Moy. par colocataire : <strong style={{ color: 'var(--accent)' }}>{avgPerPerson.toFixed(2)}€</strong>
            </p>
          )}
        </div>

        {/* Per-member breakdown */}
        {budgetStats.length > 0 && (
          <div>
            <div className="section-header"><span className="section-title">Répartition par colocataire</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {budgetStats.map(m => {
                const pct = totalSpent > 0 ? (m.total / totalSpent) * 100 : 0;
                const diff = m.total - avgPerPerson;
                return (
                  <div key={m.id} className="card" style={{ padding: '14px 16px' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                      <div className="flex items-center gap-3">
                        <div className="avatar" style={{ background: m.color || '#6C5CE7', color: '#fff' }}>
                          {m.name?.[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9rem' }}>{m.name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                            {diff > 0.01
                              ? <span style={{ color: 'var(--secondary)' }}>+{diff.toFixed(2)}€ de plus</span>
                              : diff < -0.01
                              ? <span style={{ color: 'var(--danger)' }}>{diff.toFixed(2)}€ de moins</span>
                              : <span style={{ color: 'var(--text-dim)' }}>Équilibré ✓</span>
                            }
                          </div>
                        </div>
                      </div>
                      <div className="font-mono" style={{ fontSize: '1.2rem', fontWeight: 700, color: m.color || 'var(--text)' }}>
                        {m.total.toFixed(2)}€
                      </div>
                    </div>
                    <div className="fill-bar-wrap">
                      <div className="fill-bar" style={{ width: `${pct}%`, background: m.color || 'var(--primary)' }} />
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 4 }}>{pct.toFixed(0)}% du total</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Balance (who owes who) */}
        {budgetStats.length >= 2 && (
          <BalanceSheet stats={budgetStats} avg={avgPerPerson} />
        )}

        {/* History */}
        <div>
          <div className="section-header"><span className="section-title">Historique des achats</span></div>
          {history.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">🧾</div>
              <p>Aucun achat enregistré</p>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {history.map(p => (
              <div key={p.id} className="card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
                <div className="flex items-center gap-3">
                  <div className="avatar" style={{ width: 30, height: 30, background: p.added_by_color || '#6C5CE7', fontSize: '0.72rem', color: '#fff' }}>
                    {p.added_by_name?.[0] || '?'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text)' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      {p.added_by_name} · {p.category === 'fridge' ? '❄️' : '🗃️'} · {new Date(p.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                    </div>
                  </div>
                </div>
                <div className="font-mono" style={{ fontWeight: 600, fontSize: '0.9rem', color: p.price > 0 ? 'var(--accent)' : 'var(--text-dim)' }}>
                  {p.price > 0 ? `${p.price.toFixed(2)}€` : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BalanceSheet({ stats, avg }) {
  const balances = stats.map(m => ({ ...m, balance: m.total - avg }));
  const creditors = balances.filter(m => m.balance > 0.01).sort((a, b) => b.balance - a.balance);
  const debtors = balances.filter(m => m.balance < -0.01).sort((a, b) => a.balance - b.balance);

  if (!creditors.length) return null;

  return (
    <div>
      <div className="section-header"><span className="section-title">Qui doit quoi ?</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {debtors.map(d => {
          const owes = Math.abs(d.balance);
          const to = creditors[0];
          return (
            <div key={d.id} className="card" style={{ padding: '12px 16px', background: 'rgba(225, 112, 85, 0.08)', border: '1px solid rgba(225,112,85,0.2)', flexDirection: 'row', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="avatar" style={{ background: d.color, color: '#fff', fontSize: '0.75rem' }}>{d.name[0]}</div>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>{d.name}</span>
                <span style={{ color: 'var(--text-muted)' }}> doit </span>
                <strong className="font-mono" style={{ color: 'var(--danger)' }}>{owes.toFixed(2)}€</strong>
                <span style={{ color: 'var(--text-muted)' }}> à </span>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>{to.name}</span>
              </div>
              <div className="avatar" style={{ background: to.color, color: '#fff', fontSize: '0.75rem' }}>{to.name[0]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
