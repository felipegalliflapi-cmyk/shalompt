// src/components/TabBar.jsx
import React from 'react';
import { useApp } from '../store/AppContext';

const TABS = [
  { id: 'dashboard', label: 'Início', icon: (active) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )},
  { id: 'incomes', label: 'Entradas', icon: (active) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )},
  { id: 'expenses', label: 'Gastos', icon: (active) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  )},
  { id: 'fixed', label: 'Fixas', icon: (active) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )},
];

export default function TabBar() {
  const { activeTab, setTab } = useApp();

  return (
    <div style={{
      display: 'flex',
      background: 'rgba(17,17,17,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: '1px solid var(--border)',
      paddingBottom: 'calc(var(--safe-bottom) + 4px)',
      paddingTop: '8px',
      paddingLeft: 4,
      paddingRight: 4,
      position: 'sticky',
      bottom: 0,
      zIndex: 20,
    }}>
      {TABS.map(tab => {
        const active = activeTab === tab.id;
        const colors = {
          dashboard: 'var(--accent)',
          incomes: 'var(--blue)',
          expenses: 'var(--red)',
          fixed: 'var(--orange)',
        };
        const accentColor = colors[tab.id];

        return (
          <button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px 0 8px',
              color: active ? accentColor : 'var(--text3)',
              transition: 'all 0.2s',
              position: 'relative',
            }}
          >
            {active && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 24,
                height: 2,
                borderRadius: 1,
                background: accentColor,
              }} />
            )}
            <div style={{ transform: active ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.2s' }}>
              {tab.icon(active)}
            </div>
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400, letterSpacing: '0.02em' }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
