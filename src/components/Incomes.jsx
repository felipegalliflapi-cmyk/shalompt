// src/components/Incomes.jsx
import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { formatCurrency, formatDateFull, todayISO, monthKey } from '../utils/finance';

function IncomeItem({ income, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const isReceived = income.date <= todayISO();

  return (
    <div className="card" style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: isReceived ? 'var(--accent-dim)' : 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
        {isReceived ? '💰' : '⏳'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{income.name}</div>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>{formatDateFull(income.date)}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--mono)', fontWeight: 500, color: isReceived ? 'var(--accent)' : 'var(--text2)' }}>
          {formatCurrency(income.amount)}
        </div>
        <div style={{ fontSize: 11, marginTop: 2 }}>
          <span className={`chip ${isReceived ? 'chip-green' : 'chip-orange'}`} style={{ fontSize: 10, padding: '2px 8px' }}>
            {isReceived ? 'recebido' : 'pendente'}
          </span>
        </div>
      </div>
      <button
        onClick={() => confirming ? onDelete(income.id) : setConfirming(true)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: confirming ? 'var(--red)' : 'var(--text3)', fontSize: 18, padding: '4px', flexShrink: 0, transition: 'color 0.15s' }}
      >
        {confirming ? '✓' : '×'}
      </button>
    </div>
  );
}

function AddIncomeForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const num = parseFloat(amount.replace(',', '.'));
    if (!num || !name) return;
    setSaving(true);
    await onAdd({ name, amount: num, date });
    onCancel();
  };

  return (
    <div className="card" style={{ marginBottom: 16, border: '1px solid var(--accent)', background: 'rgba(52,199,89,0.04)' }}>
      <div style={{ marginBottom: 14, fontSize: 15, fontWeight: 500 }}>Nova entrada</div>

      <div style={{ marginBottom: 12 }}>
        <label className="label" style={{ display: 'block', marginBottom: 6 }}>Nome</label>
        <input
          className="input"
          type="text"
          placeholder="Ex: Salário, Freelance, Extra..."
          value={name}
          onChange={e => setName(e.target.value)}
          autoFocus
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label className="label" style={{ display: 'block', marginBottom: 6 }}>Valor</label>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 14 }}>R$</span>
          <input
            className="input mono"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            style={{ paddingLeft: 44, fontSize: 18, fontWeight: 500 }}
          />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label className="label" style={{ display: 'block', marginBottom: 6 }}>Data que caiu</label>
        <input
          className="input"
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancelar</button>
        <button
          className="btn btn-primary"
          style={{ flex: 2, opacity: (!amount || !name) ? 0.5 : 1 }}
          disabled={!amount || !name || saving}
          onClick={handleSave}
        >
          {saving ? 'Salvando...' : 'Adicionar entrada'}
        </button>
      </div>
    </div>
  );
}

export default function Incomes() {
  const { incomes, addIncome, deleteIncome, financials } = useApp();
  const [showForm, setShowForm] = useState(false);

  const mk = monthKey();
  const monthName = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const totalReceived = incomes.filter(i => i.date <= todayISO()).reduce((s, i) => s + i.amount, 0);
  const totalPending = incomes.filter(i => i.date > todayISO()).reduce((s, i) => s + i.amount, 0);

  return (
    <div className="scroll-area" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      {/* Header */}
      <div className="fade-up" style={{ padding: '20px 0 16px' }}>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4, textTransform: 'capitalize' }}>{monthName}</div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em' }}>Entradas do mês</div>
      </div>

      {/* Summary */}
      {incomes.length > 0 && (
        <div className="fade-up" style={{ animationDelay: '60ms', display: 'flex', gap: 10, marginBottom: 16 }}>
          <div className="card" style={{ flex: 1 }}>
            <div className="label" style={{ marginBottom: 6, color: 'rgba(52,199,89,0.6)' }}>Recebido</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: 'var(--accent)' }}>
              {formatCurrency(totalReceived, true)}
            </div>
          </div>
          {totalPending > 0 && (
            <div className="card" style={{ flex: 1 }}>
              <div className="label" style={{ marginBottom: 6, color: 'rgba(255,159,10,0.6)' }}>Previsto</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 500, color: 'var(--orange)' }}>
                {formatCurrency(totalPending, true)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <AddIncomeForm
          onAdd={addIncome}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Income list */}
      {incomes.length === 0 && !showForm ? (
        <div className="empty fade-up" style={{ animationDelay: '100ms' }}>
          <div className="empty-icon">💸</div>
          <div style={{ fontWeight: 500, color: 'var(--text2)' }}>Nenhuma entrada ainda</div>
          <div style={{ fontSize: 13 }}>Adicione seu salário, freelas ou qualquer entrada de dinheiro deste mês.</div>
        </div>
      ) : (
        <div className="fade-up" style={{ animationDelay: '100ms' }}>
          {incomes
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(income => (
              <IncomeItem key={income.id} income={income} onDelete={deleteIncome} />
            ))}
        </div>
      )}

      {/* Add button */}
      {!showForm && (
        <button
          className="btn btn-primary fade-up"
          style={{ animationDelay: incomes.length > 0 ? '160ms' : '140ms', marginTop: incomes.length > 0 ? 8 : 0 }}
          onClick={() => setShowForm(true)}
        >
          <span style={{ fontSize: 18 }}>+</span> Adicionar entrada
        </button>
      )}

      {/* Info box */}
      <div className="card fade-up" style={{ animationDelay: '200ms', marginTop: 16, background: 'var(--blue-dim)', border: '1px solid rgba(10,132,255,0.15)' }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          💡 <strong style={{ color: 'var(--text)' }}>Como funciona:</strong> Cada entrada tem uma data real. O app usa apenas o dinheiro que já chegou para calcular seu saldo e orçamento diário.
        </div>
      </div>
    </div>
  );
}
