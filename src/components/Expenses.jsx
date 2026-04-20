// src/components/Expenses.jsx
import React, { useState, useMemo } from 'react';
import { useApp } from '../store/AppContext';
import { formatCurrency, formatDate, monthKey, todayISO } from '../utils/finance';
import AddExpenseSheet from './AddExpenseSheet';

function ExpenseItem({ expense, onDelete }) {
  const [swiped, setSwiped] = useState(false);

  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
      onClick={() => setSwiped(!swiped)}
    >
      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
        {expense.icon || '💳'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{expense.description || expense.category}</div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>{formatDate(expense.date)}</span>
          <span>·</span>
          <span className="chip" style={{ padding: '1px 8px', fontSize: 11 }}>{expense.category}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        {swiped ? (
          <button
            className="btn btn-danger"
            onClick={(e) => { e.stopPropagation(); onDelete(expense.id); }}
            style={{ padding: '6px 12px', fontSize: 12 }}
          >
            Apagar
          </button>
        ) : (
          <div style={{ fontFamily: 'var(--mono)', fontWeight: 500, color: 'var(--red)' }}>
            −{formatCurrency(expense.amount, true)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Expenses() {
  const { expenses, deleteExpense, financials } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('mes'); // 'hoje' | 'mes' | 'tudo'

  const mk = monthKey();
  const today = todayISO();

  const filtered = useMemo(() => {
    if (filter === 'hoje') return expenses.filter(e => e.date === today);
    if (filter === 'mes') {
      const start = `${mk}-01`;
      const end = `${mk}-31`;
      return expenses.filter(e => e.date >= start && e.date <= end);
    }
    return expenses;
  }, [expenses, filter, mk, today]);

  // Group by date
  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach(e => {
      if (!groups[e.date]) groups[e.date] = [];
      groups[e.date].push(e);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  // Category summary
  const byCat = useMemo(() => {
    const cats = {};
    filtered.forEach(e => {
      if (!cats[e.category]) cats[e.category] = { amount: 0, icon: e.icon, count: 0 };
      cats[e.category].amount += e.amount;
      cats[e.category].count++;
    });
    return Object.entries(cats).sort((a, b) => b[1].amount - a[1].amount).slice(0, 4);
  }, [filtered]);

  return (
    <div className="scroll-area" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      {/* Header */}
      <div className="fade-up" style={{ padding: '20px 0 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em' }}>Gastos</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 20, color: 'var(--red)', marginTop: 4 }}>
            −{formatCurrency(total, true)}
          </div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ padding: '10px 16px', fontSize: 14 }}
          onClick={() => setShowAdd(true)}
        >
          + Novo
        </button>
      </div>

      {/* Filter */}
      <div className="fade-up" style={{ animationDelay: '40ms', display: 'flex', gap: 8, marginBottom: 16, background: 'var(--surface)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
        {[['hoje', 'Hoje'], ['mes', 'Este mês'], ['tudo', 'Tudo']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: 13, background: filter === val ? 'var(--surface3)' : 'transparent', color: filter === val ? 'var(--text)' : 'var(--text3)' }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Category breakdown */}
      {byCat.length > 0 && (
        <div className="fade-up" style={{ animationDelay: '80ms', display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
          {byCat.map(([cat, data]) => (
            <div key={cat} className="card" style={{ flexShrink: 0, minWidth: 90, padding: '12px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{data.icon}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 500 }}>{formatCurrency(data.amount, true)}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{cat}</div>
            </div>
          ))}
        </div>
      )}

      {/* List */}
      {grouped.length === 0 ? (
        <div className="empty fade-up" style={{ animationDelay: '100ms' }}>
          <div className="empty-icon">🎉</div>
          <div style={{ fontWeight: 500, color: 'var(--text2)' }}>Sem gastos</div>
          <div style={{ fontSize: 13 }}>Nenhum registro encontrado para este período.</div>
        </div>
      ) : (
        <div className="fade-up" style={{ animationDelay: '100ms' }}>
          {grouped.map(([date, items]) => {
            const dayTotal = items.reduce((s, e) => s + e.amount, 0);
            const d = new Date(date + 'T12:00:00');
            const isToday = date === today;
            const label = isToday ? 'Hoje' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });

            return (
              <div key={date} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0 4px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: isToday ? 'var(--text)' : 'var(--text3)', textTransform: 'capitalize' }}>{label}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text3)' }}>−{formatCurrency(dayTotal, true)}</div>
                </div>
                {items.map(e => (
                  <ExpenseItem key={e.id} expense={e} onDelete={deleteExpense} />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {showAdd && <AddExpenseSheet onClose={() => setShowAdd(false)} />}
    </div>
  );
}
