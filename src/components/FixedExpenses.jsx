// src/components/FixedExpenses.jsx
import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { formatCurrency } from '../utils/finance';

const ICONS = ['🏠', '📱', '💡', '🌊', '🎬', '🎵', '🏋️', '📚', '🚗', '🏥', '🛡️', '💳'];

function FixedItem({ fe, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="card" style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--orange-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
        {fe.icon || '💳'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fe.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>todo dia {fe.chargeDay}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
        <div>
          <div style={{ fontFamily: 'var(--mono)', fontWeight: 500, color: 'var(--orange)' }}>{formatCurrency(fe.amount, true)}</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>por mês</div>
        </div>
        <button
          onClick={() => confirming ? onDelete(fe.id) : setConfirming(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: confirming ? 'var(--red)' : 'var(--text3)', fontSize: 18, padding: '4px', transition: 'color 0.15s' }}
        >
          {confirming ? '✓' : '×'}
        </button>
      </div>
    </div>
  );
}

function AddFixedForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [chargeDay, setChargeDay] = useState('5');
  const [icon, setIcon] = useState('💳');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const num = parseFloat(amount.replace(',', '.'));
    const day = parseInt(chargeDay, 10);
    if (!num || !name || !day || day < 1 || day > 31) return;
    setSaving(true);
    await onAdd({ name, amount: num, chargeDay: day, icon, frequency: 'monthly' });
    onCancel();
  };

  return (
    <div className="card" style={{ marginBottom: 16, border: '1px solid var(--orange)', background: 'rgba(255,159,10,0.04)' }}>
      <div style={{ marginBottom: 14, fontSize: 15, fontWeight: 500 }}>Nova despesa fixa</div>

      {/* Icon picker */}
      <div style={{ marginBottom: 14 }}>
        <label className="label" style={{ display: 'block', marginBottom: 8 }}>Ícone</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ICONS.map(i => (
            <button
              key={i}
              onClick={() => setIcon(i)}
              style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid', borderColor: icon === i ? 'var(--accent)' : 'var(--border)', background: icon === i ? 'var(--accent-dim)' : 'var(--surface)', fontSize: 20, cursor: 'pointer' }}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label className="label" style={{ display: 'block', marginBottom: 6 }}>Nome</label>
        <input className="input" type="text" placeholder="Ex: Aluguel, Netflix, Academia..." value={name} onChange={e => setName(e.target.value)} autoFocus />
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 2 }}>
          <label className="label" style={{ display: 'block', marginBottom: 6 }}>Valor mensal</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 14 }}>R$</span>
            <input className="input mono" type="text" inputMode="decimal" placeholder="0,00" value={amount} onChange={e => setAmount(e.target.value)} style={{ paddingLeft: 40, fontWeight: 500 }} />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <label className="label" style={{ display: 'block', marginBottom: 6 }}>Dia cobr.</label>
          <input className="input" type="number" min="1" max="31" value={chargeDay} onChange={e => setChargeDay(e.target.value)} style={{ textAlign: 'center' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancelar</button>
        <button
          className="btn btn-primary"
          style={{ flex: 2, background: 'var(--orange)', opacity: (!amount || !name) ? 0.5 : 1 }}
          disabled={!amount || !name || saving}
          onClick={handleSave}
        >
          {saving ? 'Salvando...' : 'Adicionar'}
        </button>
      </div>
    </div>
  );
}

export default function FixedExpenses() {
  const { fixedExpenses, addFixedExpense, deleteFixedExpense } = useApp();
  const [showForm, setShowForm] = useState(false);

  const totalFixed = fixedExpenses.reduce((s, fe) => s + fe.amount, 0);

  return (
    <div className="scroll-area" style={{ flex: 1, padding: '0 16px', paddingBottom: 24 }}>
      {/* Header */}
      <div className="fade-up" style={{ padding: '20px 0 16px' }}>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em' }}>Despesas fixas</div>
        {fixedExpenses.length > 0 && (
          <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 22, color: 'var(--orange)' }}>
              {formatCurrency(totalFixed, true)}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text3)' }}>por mês</div>
          </div>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <AddFixedForm onAdd={addFixedExpense} onCancel={() => setShowForm(false)} />
      )}

      {/* List */}
      {fixedExpenses.length === 0 && !showForm ? (
        <div className="empty fade-up" style={{ animationDelay: '60ms' }}>
          <div className="empty-icon">📋</div>
          <div style={{ fontWeight: 500, color: 'var(--text2)' }}>Nenhuma despesa fixa</div>
          <div style={{ fontSize: 13 }}>Adicione aluguel, assinaturas, planos e contas recorrentes. Elas serão descontadas automaticamente do seu orçamento.</div>
        </div>
      ) : (
        <div className="fade-up" style={{ animationDelay: '60ms' }}>
          {fixedExpenses
            .sort((a, b) => a.chargeDay - b.chargeDay)
            .map(fe => (
              <FixedItem key={fe.id} fe={fe} onDelete={deleteFixedExpense} />
            ))}
        </div>
      )}

      {!showForm && (
        <button
          className="btn fade-up"
          style={{ width: '100%', padding: '15px', background: 'var(--orange-dim)', color: 'var(--orange)', border: '1px solid rgba(255,159,10,0.2)', borderRadius: 'var(--radius-sm)', marginTop: fixedExpenses.length > 0 ? 8 : 0, animationDelay: '100ms' }}
          onClick={() => setShowForm(true)}
        >
          <span style={{ fontSize: 18 }}>+</span> Adicionar despesa fixa
        </button>
      )}

      {/* Info */}
      <div className="card fade-up" style={{ animationDelay: '140ms', marginTop: 16, background: 'var(--orange-dim)', border: '1px solid rgba(255,159,10,0.15)' }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          ⚡ As despesas fixas são descontadas automaticamente do saldo disponível conforme a data de cobrança chega.
        </div>
      </div>
    </div>
  );
}
