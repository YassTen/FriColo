import { useEffect, useState } from 'react';
import { useProductStore } from '../store';

export default function SmartBanner() {
  const { lastConsumed, clearLastConsumed } = useProductStore();
  const [visible, setVisible] = useState(false);
  const [partner, setPartner] = useState(null);

  useEffect(() => {
    if (lastConsumed) {
      // Determine partner context based on category
      let info = null;
      if (lastConsumed.category === 'fridge') {
        info = {
          name: 'Too Good To Go',
          msg: `Plus de ${lastConsumed.name.toLowerCase()} ? Sauvez un panier frais à 400m !`,
          color: '#006B54', // TGTG color
          icon: '🍲'
        };
      } else if (lastConsumed.category === 'cupboard') {
        info = {
          name: 'Lidl',
          msg: `Le placard se vide ! ${lastConsumed.name} est en promotion près de chez vous.`,
          color: '#0050AA', // Lidl blue
          icon: '🛒'
        };
      } else if (lastConsumed.category === 'household') {
        info = {
          name: 'Action',
          msg: `Produit d'entretien épuisé ! Faites le plein à petit prix chez Action (750m).`,
          color: '#00529C', // Action blue
          icon: '🧽'
        };
      }

      if (info) {
        setPartner(info);
        setVisible(true);
        // Auto-hide after 6 seconds
        const timer = setTimeout(() => {
          setVisible(false);
          setTimeout(clearLastConsumed, 500); // clear after anim
        }, 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [lastConsumed, clearLastConsumed]);

  if (!visible && (!partner || !lastConsumed)) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '16px',
      right: '16px',
      zIndex: 100,
      background: partner?.color || 'var(--primary)',
      color: 'white',
      padding: '12px 16px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      transform: visible ? 'translateY(0)' : 'translateY(150%)',
      opacity: visible ? 1 : 0,
      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    }}>
      <div style={{ fontSize: '1.8rem' }}>{partner?.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.9 }}>
          Partenaire local : {partner?.name}
        </div>
        <div style={{ fontSize: '0.85rem', lineHeight: 1.3, marginTop: 2 }}>
          {partner?.msg}
        </div>
      </div>
      <button 
        style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onClick={() => { setVisible(false); setTimeout(clearLastConsumed, 500); }}
      >
        ✕
      </button>
    </div>
  );
}
