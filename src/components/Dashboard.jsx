// src/components/Dashboard.jsx
import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { formatCurrency, formatDate, formatDateFull } from '../utils/finance';
import AddExpenseSheet from './AddExpenseSheet';

function HealthRing({ score }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? 'var(--accent)' : score >= 40 ? 'var(--orange)' : 'var(--red)';
  
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx="44" cy="44" r={r} fill="none" stroke="var(--surface3)" strokeWidth="6" />
      <circle
        cx="44" cy="44" r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 44 44)"
        style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34,1.56,0.64,1), stroke 0.3s' }}
      />
      <text x="44" y="44" textAnchor="middle" dominantBaseline="middle"
        style={{ fill: color, fontFamily: 'var(--mono)', fontSize: '16px', fontWeight: 500 }}>
        {score}
      </text>
    </svg>
  );
}

function StatCard({ label, value, sub, color = 'text', compact = false, delay = 0 }) {
  const colors = {
    text: 'var(--text)',
    green: 'var(--accent)',
    red: 'var(--red)',
    orange: 'var(--orange)',
    blue: 'var(--blue)',
  };
  return (
    <div className="card fade-up" style={{ animationDelay: `${delay}ms`, flex: 1, minWidth: 0 }}>
      <div className="label" style={{ marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: compact ? '18px' : '22px', fontWeight: 500, color: colors[color], letterSpacing: '-0.02em', lineHeight: 1.2 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { financials, incomes, fixedExpenses } = useApp();
  const [showAddExpense, setShowAddExpense] = useState(false);

  if (!financials) return null;

  const {
    balance,
    spendable,
    dailyBudget,
    todaySpent,
    totalReceived,
    totalSpent,
    nextIncome,
    daysRemaining,
    fixedPending,
    healthScore,
    avgDailySpend,
  } = financials;

  const todayOK = todaySpent <= dailyBudget;
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="scroll-area" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      {/* Header */}
      <div className="fade-up" style={{ padding: '20px 0 16px' }}>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4, textTransform: 'capitalize' }}>{today}</div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
          Visão geral
        </div>
      </div>

      {/* Hero Card */}
      <div className="fade-up" style={{ animationDelay: '60ms', background: 'linear-gradient(135deg, #161a16 0%, #0f1a10 100%)', border: '1px solid rgba(52,199,89,0.15)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="label" style={{ marginBottom: 8, color: 'rgba(52,199,89,0.6)' }}>Saldo disponível</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 38, fontWeight: 300, color: 'var(--accent)', letterSpacing: '-0.04em', lineHeight: 1 }}>
              {formatCurrency(spendable)}
            </div>
            <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text3)' }}>
              {daysRemaining} dia{daysRemaining !== 1 ? 's' : ''} até {nextIncome ? `próxima entrada` : 'fim do mês'}
            </div>
          </div>
          <HealthRing score={healthScore} />
        </div>

        <div className="divider" style={{ margin: '20px 0 16px', background: 'rgba(52,199,89,0.1)' }} />

        <div style={{ display: 'flex', gap: 0 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Por dia</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: 'var(--text)', letterSpacing: '-0.02em' }}>
              {formatCurrency(dailyBudget, true)}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Hoje</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: todayOK ? 'var(--text)' : 'var(--red)', letterSpacing: '-0.02em' }}>
              {formatCurrency(todaySpent, true)}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Média/dia</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: 'var(--text3)', letterSpacing: '-0.02em' }}>
              {formatCurrency(avgDailySpend, true)}
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
        <StatCard label="Recebido" value={formatCurrency(totalReceived, true)} color="text" delay={100} />
        <StatCard label="Gasto" value={formatCurrency(totalSpent, true)} color={totalSpent > totalReceived ? 'red' : 'text'} delay={140} />
        <StatCard label="Fixas p/ pagar" value={formatCurrency(fixedPending, true)} color={fixedPending > 0 ? 'orange' : 'text'} delay={180} />
      </div>

      {/* Next income */}
      {nextIncome && (
        <div className="card fade-up" style={{ animationDelay: '220ms', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--blue-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
            📅
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>Próxima entrada</div>
            <div style={{ fontWeight: 500, marginTop: 2 }}>{nextIncome.name}</div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--mono)', fontWeight: 500, color: 'var(--blue)' }}>{formatCurrency(nextIncome.amount, true)}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{formatDate(nextIncome.date)}</div>
          </div>
        </div>
      )}

      {/* Today's budget status */}
      <div className="card fade-up" style={{ animationDelay: '260ms', marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <div className="label">Orçamento de hoje</div>
          <div style={{ fontSize: 12, color: todayOK ? 'var(--accent)' : 'var(--red)' }}>
            {todayOK ? '✓ dentro do limite' : '✗ acima do limite'}
          </div>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, (todaySpent / Math.max(dailyBudget, 0.01)) * 100)}%`,
              background: todayOK ? 'var(--accent)' : 'var(--red)',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--text3)' }}>
          <span>{formatCurrency(todaySpent)} gastos</span>
          <span>limite {formatCurrency(dailyBudget)}</span>
        </div>
      </div>

      {/* Add expense button */}
      <button
        className="btn btn-primary fade-up"
        style={{ animationDelay: '300ms', marginTop: 4 }}
        onClick={() => setShowAddExpense(true)}
      >
        <span style={{ fontSize: 18 }}>+</span> Registrar gasto
      </button>

      {showAddExpense && (
        <AddExpenseSheet onClose={() => setShowAddExpense(false)} />
      )}
    </div>
  );
}
