import { useState, useEffect } from 'react';
import { useAuthStore, useProductStore } from './store';
import AuthScreen from './pages/Auth';
import GroupSetup from './pages/GroupSetup';
import HomeScreen from './pages/Home';
import RecipesScreen from './pages/Recipes';
import BudgetScreen from './pages/Budget';
import ProfilesScreen from './pages/Profiles';

const TABS = [
  { id: 'home', icon: '🏠', label: 'Frigo' },
  { id: 'budget', icon: '💰', label: 'Budget' },
  { id: 'recipes', icon: '🍳', label: 'Recettes' },
  { id: 'profiles', icon: '👥', label: 'Profils' },
];

export default function App() {
  const { user, fetchGroup, group } = useAuthStore();
  const { fetch: fetchProducts } = useProductStore();
  const [tab, setTab] = useState('home');
  const [groupChecked, setGroupChecked] = useState(false);

  useEffect(() => {
    if (user) {
      fetchGroup().finally(() => setGroupChecked(true));
    }
  }, [user]);

  useEffect(() => {
    if (user && group) fetchProducts();
  }, [user, group]);

  // Not logged in
  if (!user) return <AuthScreen />;

  // Logged in but no group yet
  if (user && groupChecked && !group) return <GroupSetup />;

  // Loading group check
  if (user && !groupChecked) {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }} className="anim-float">🛒</div>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', position: 'relative', minHeight: '100dvh' }}>
      {/* Page content */}
      <div style={{ display: tab === 'home' ? 'block' : 'none' }}><HomeScreen /></div>
      <div style={{ display: tab === 'budget' ? 'block' : 'none' }}><BudgetScreen /></div>
      <div style={{ display: tab === 'recipes' ? 'block' : 'none' }}><RecipesScreen /></div>
      <div style={{ display: tab === 'profiles' ? 'block' : 'none' }}><ProfilesScreen /></div>

      {/* Bottom navigation */}
      <nav className="bottom-nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`nav-item ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="nav-icon">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
