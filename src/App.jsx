// src/App.jsx
import React, { Suspense } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import TabBar from './components/TabBar';
import Dashboard from './components/Dashboard';
import Incomes from './components/Incomes';
import Expenses from './components/Expenses';
import FixedExpenses from './components/FixedExpenses';

function LoadingScreen() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
    }}>
      <div style={{
        width: 64,
        height: 64,
        borderRadius: 16,
        background: 'linear-gradient(135deg, #0f1a10, #161a16)',
        border: '1px solid rgba(52,199,89,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 28,
        animation: 'pulse 1.5s ease-in-out infinite',
      }}>
        💰
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text3)', letterSpacing: '0.1em' }}>
        FINFLOW
      </div>
    </div>
  );
}

function AppContent() {
  const { loading, activeTab } = useApp();

  if (loading) return <LoadingScreen />;

  return (
    <>
      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', paddingTop: 'var(--safe-top)' }}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'incomes' && <Incomes />}
        {activeTab === 'expenses' && <Expenses />}
        {activeTab === 'fixed' && <FixedExpenses />}
      </div>

      <TabBar />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
