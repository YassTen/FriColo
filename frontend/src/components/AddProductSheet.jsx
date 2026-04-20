import { useState, useEffect } from 'react';
import { useProductStore } from '../store';

const COLORS = ['#6C5CE7', '#00B894', '#FDCB6E', '#E17055', '#fd79a8', '#0984e3', '#00cec9', '#e84393'];

const PRODUCT_SUGGESTIONS = {
  fridge: ['Lait', 'Œufs', 'Fromage', 'Yaourt', 'Beurre', 'Jus d\'orange', 'Limonade', 'Carottes', 'Salade', 'Tomates', 'Jambon', 'Poulet'],
  cupboard: ['Pâtes', 'Riz', 'Farine', 'Huile', 'Sel', 'Poivre', 'Sucre', 'Café', 'Thé', 'Céréales', 'Biscuits', 'Chips', 'Sauce tomate', 'Bouillon'],
};

export default function AddProductSheet({ onClose }) {
  const addProducts = useProductStore(s => s.addProducts);
  const [items, setItems] = useState([{ name: '', category: 'fridge', price: '', quantity: 1 }]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('fridge');

  const addRow = () => setItems(i => [...i, { name: '', category: activeCategory, price: '', quantity: 1 }]);

  const updateItem = (idx, field, val) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it));

  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));

  const quickAdd = (name) => {
    setItems(prev => [...prev.filter(i => i.name !== ''), { name, category: activeCategory, price: '', quantity: 1 }]);
  };

  const handleSubmit = async () => {
    const valid = items.filter(i => i.name.trim());
    if (!valid.length) return;
    setLoading(true);
    try {
      await addProducts(valid.map(i => ({
        name: i.name.trim(),
        category: i.category,
        price: parseFloat(i.price) || 0,
        quantity: parseInt(i.quantity) || 1,
      })));
      onClose();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.error || e.message));
    } finally { setLoading(false); }
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet anim-fadeInUp" style={{ maxHeight: '85dvh' }}>
        <div className="sheet-handle" />
        <h3 style={{ marginBottom: 4 }}>🛒 Ajouter des produits</h3>
        <p style={{ marginBottom: 16, fontSize: '0.85rem' }}>Saisie manuelle de tes achats</p>

        {/* Category toggle */}
        <div className="flex gap-2" style={{ marginBottom: 16 }}>
          {['fridge', 'cupboard'].map(cat => (
            <button
              key={cat}
              className={`chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'fridge' ? '❄️ Frigo' : '🗃️ Placard'}
            </button>
          ))}
        </div>

        {/* Quick suggestions */}
        <div style={{ marginBottom: 14 }}>
          <p style={{ fontSize: '0.78rem', marginBottom: 8, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Suggestions rapides</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PRODUCT_SUGGESTIONS[activeCategory].map(s => (
              <button key={s} className="chip" style={{ fontSize: '0.75rem', padding: '3px 10px' }} onClick={() => quickAdd(s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* Product rows */}
        <div className="flex-col gap-2" style={{ marginBottom: 14, maxHeight: '30dvh', overflowY: 'auto' }}>
          {items.map((item, idx) => (
            <div key={idx} className="card" style={{ padding: '12px', gap: 8, display: 'flex', flexDirection: 'column' }}>
              <div className="flex gap-2 items-center">
                <input
                  className="input"
                  placeholder="Nom du produit"
                  value={item.name}
                  onChange={e => updateItem(idx, 'name', e.target.value)}
                  style={{ flex: 2 }}
                />
                <select
                  className="input"
                  value={item.category}
                  onChange={e => updateItem(idx, 'category', e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="fridge">❄️ Frigo</option>
                  <option value="cupboard">🗃️ Placard</option>
                </select>
                {items.length > 1 && (
                  <button className="btn btn-ghost btn-sm" onClick={() => removeItem(idx)} style={{ color: 'var(--danger)', padding: '8px' }}>✕</button>
                )}
              </div>
              <div className="flex gap-2">
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Prix (€)</label>
                  <input className="input" type="number" min="0" step="0.10" placeholder="0.00" value={item.price} onChange={e => updateItem(idx, 'price', e.target.value)} />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Qté</label>
                  <input className="input" type="number" min="1" placeholder="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button className="btn btn-secondary w-full" style={{ marginBottom: 12 }} onClick={addRow}>+ Ajouter un produit</button>
        <button className="btn btn-primary w-full btn-lg" onClick={handleSubmit} disabled={loading}>
          {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : '✅ Valider les courses'}
        </button>
      </div>
    </div>
  );
}
