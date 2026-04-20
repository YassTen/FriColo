import { useState, useEffect } from 'react';
import { useRecipeStore, useProductStore } from '../store';

const PREP_FILTERS = [
  { label: 'Tous', max: Infinity },
  { label: '< 15 min', max: 15 },
  { label: '< 30 min', max: 30 },
];

export default function RecipesScreen() {
  const { recipes, loading, fetch } = useRecipeStore();
  const { products } = useProductStore();
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [prepFilter, setPrepFilter] = useState(Infinity);
  const [search, setSearch] = useState('');

  useEffect(() => { fetch(); }, []);

  const productNames = products.map(p => p.name.toLowerCase());

  const canMake = (recipe) => {
    const ingredients = JSON.parse(recipe.ingredients || '[]');
    if (!ingredients.length) return false;
    return ingredients.every(ing => productNames.some(n => n.includes(ing.name?.toLowerCase())));
  };

  const filtered = recipes.filter(r =>
    (r.prep_time <= prepFilter) &&
    (r.title.toLowerCase().includes(search.toLowerCase()) || !search)
  );

  if (selected) return <RecipeDetail recipe={selected} onBack={() => setSelected(null)} canMake={canMake(selected)} />;
  if (showAdd) return <AddRecipeForm onBack={() => setShowAdd(false)} />;

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
          <h2>🍳 Recettes</h2>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Ajouter</button>
        </div>
        <input className="input" placeholder="🔍 Rechercher une recette..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="flex gap-2" style={{ marginTop: 10 }}>
          {PREP_FILTERS.map(f => (
            <button key={f.label} className={`chip ${prepFilter === f.max ? 'active' : ''}`} onClick={() => setPrepFilter(f.max)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content">
        {loading && <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>}

        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🍽️</div>
            <h3>Aucune recette trouvée</h3>
            <p>Essaie d'autres filtres ou ajoute ta propre recette !</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((r, i) => (
            <button
              key={r.id}
              className="card"
              onClick={() => setSelected(r)}
              style={{ cursor: 'pointer', textAlign: 'left', border: 'none', display: 'flex', gap: 14, alignItems: 'center', animationDelay: `${i * 0.05}s` }}
            >
              {/* Recipe icon/color block */}
              <div style={{
                width: 56, height: 56, borderRadius: 'var(--radius-md)', flexShrink: 0,
                background: r.is_default ? 'var(--gradient-primary)' : 'var(--gradient-green)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem',
              }}>
                {['🍝', '🍳', '🍚', '🥪', '🍲', '🥞'][Math.abs(r.title.charCodeAt(0)) % 6]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text)', fontSize: '0.95rem' }}>{r.title}</span>
                  {r.is_default ? <span className="badge badge-primary">Classique</span> : <span className="badge badge-green">Maison</span>}
                </div>
                <p style={{ fontSize: '0.78rem', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.description}</p>
                <div className="flex gap-3">
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>⏱ {r.prep_time} min</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>👥 {r.servings} pers.</span>
                  {canMake(r) && <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>✓ Réalisable</span>}
                </div>
              </div>
              <span style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecipeDetail({ recipe, onBack, canMake }) {
  const ingredients = JSON.parse(recipe.ingredients || '[]');
  const steps = JSON.parse(recipe.steps || '[]');
  const { products, consume } = useProductStore();
  const [cooked, setCooked] = useState(false);

  const handleCook = async () => {
    // Mark matching ingredients as consumed
    for (const ing of ingredients) {
      const match = products.find(p => p.name.toLowerCase().includes(ing.name?.toLowerCase()));
      if (match) await consume(match.id);
    }
    setCooked(true);
    setTimeout(onBack, 1500);
  };

  if (cooked) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="text-center anim-scaleIn">
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
          <h2>Bon appétit !</h2>
          <p>Les ingrédients ont été retirés du stock.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={onBack} style={{ padding: '8px 0', marginBottom: 8 }}>← Retour</button>
        <div className="flex items-center justify-between">
          <h2>{recipe.title}</h2>
          {recipe.is_default ? <span className="badge badge-primary">Classique</span> : <span className="badge badge-green">Maison</span>}
        </div>
        <div className="flex gap-4" style={{ marginTop: 8 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>⏱ {recipe.prep_time} min</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>👥 {recipe.servings} pers.</span>
        </div>
      </div>

      <div className="page-content">
        {recipe.description && <p style={{ marginBottom: 20, fontSize: '0.9rem' }}>{recipe.description}</p>}

        {/* Ingredients */}
        <div style={{ marginBottom: 24 }}>
          <div className="section-header">
            <span className="section-title">Ingrédients</span>
            {canMake && <span className="badge badge-green">✓ Tout en stock</span>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ingredients.map((ing, i) => {
              const inStock = products.some(p => p.name.toLowerCase().includes(ing.name?.toLowerCase()));
              return (
                <div key={i} className="card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
                  <span style={{ fontWeight: 500, color: 'var(--text)' }}>{ing.name}</span>
                  <div className="flex items-center gap-2">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{ing.qty}</span>
                    <span style={{ color: inStock ? 'var(--secondary)' : 'var(--danger)', fontSize: '0.85rem' }}>{inStock ? '✓' : '✗'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: 24 }}>
          <div className="section-header"><span className="section-title">Étapes</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {steps.map((step, i) => (
              <div key={i} className="card" style={{ padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: 'row' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.82rem', flexShrink: 0, color: '#fff',
                }}>
                  {i + 1}
                </div>
                <p style={{ color: 'var(--text)', lineHeight: 1.5, margin: 0 }}>{step}</p>
              </div>
            ))}
          </div>
        </div>

        <button className="btn btn-green w-full btn-lg" onClick={handleCook}>
          🍽️ Je l'ai cuisinée !
        </button>
      </div>
    </div>
  );
}

function AddRecipeForm({ onBack }) {
  const addRecipe = useRecipeStore(s => s.addRecipe);
  const [form, setForm] = useState({ title: '', description: '', prep_time: 15, servings: 2 });
  const [ingredients, setIngredients] = useState([{ name: '', qty: '' }]);
  const [steps, setSteps] = useState(['']);
  const [loading, setLoading] = useState(false);

  const updateIng = (i, field, val) => setIngredients(prev => prev.map((it, idx) => idx === i ? { ...it, [field]: val } : it));
  const updateStep = (i, val) => setSteps(prev => prev.map((s, idx) => idx === i ? val : s));

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      await addRecipe({
        ...form,
        ingredients: ingredients.filter(i => i.name),
        steps: steps.filter(s => s),
      });
      onBack();
    } catch (e) {
      alert(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={onBack} style={{ padding: '8px 0', marginBottom: 8 }}>← Retour</button>
        <h2>✨ Nouvelle recette</h2>
      </div>
      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="input-group">
          <label className="input-label">Titre *</label>
          <input className="input" placeholder="Ex: Pasta alla norma" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div className="input-group">
          <label className="input-label">Description</label>
          <input className="input" placeholder="Courte description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="flex gap-3">
          <div className="input-group" style={{ flex: 1 }}>
            <label className="input-label">Préparation (min)</label>
            <input className="input" type="number" min="1" value={form.prep_time} onChange={e => setForm(f => ({ ...f, prep_time: +e.target.value }))} />
          </div>
          <div className="input-group" style={{ flex: 1 }}>
            <label className="input-label">Personnes</label>
            <input className="input" type="number" min="1" value={form.servings} onChange={e => setForm(f => ({ ...f, servings: +e.target.value }))} />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <div className="section-header">
            <span className="section-title">Ingrédients</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setIngredients(p => [...p, { name: '', qty: '' }])}>+ Ajouter</button>
          </div>
          {ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2" style={{ marginBottom: 8 }}>
              <input className="input" placeholder="Nom" value={ing.name} onChange={e => updateIng(i, 'name', e.target.value)} style={{ flex: 2 }} />
              <input className="input" placeholder="Quantité" value={ing.qty} onChange={e => updateIng(i, 'qty', e.target.value)} style={{ flex: 1 }} />
            </div>
          ))}
        </div>

        {/* Steps */}
        <div>
          <div className="section-header">
            <span className="section-title">Étapes</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setSteps(p => [...p, ''])}>+ Ajouter</button>
          </div>
          {steps.map((step, i) => (
            <div key={i} className="flex gap-2 items-center" style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--primary)', fontWeight: 700, width: 20, flexShrink: 0 }}>{i + 1}.</span>
              <input className="input" placeholder={`Étape ${i + 1}...`} value={step} onChange={e => updateStep(i, e.target.value)} />
            </div>
          ))}
        </div>

        <button className="btn btn-primary w-full btn-lg" onClick={handleSubmit} disabled={loading}>
          {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : '🚀 Publier la recette'}
        </button>
      </div>
    </div>
  );
}
