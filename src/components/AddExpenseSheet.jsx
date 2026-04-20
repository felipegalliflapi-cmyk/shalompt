// src/components/AddExpenseSheet.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { detectCategory, extractAmount, todayISO, CATEGORIES } from '../utils/finance';

export default function AddExpenseSheet({ onClose }) {
  const { addExpense } = useApp();
  const [mode, setMode] = useState('manual'); // 'manual' | 'paste'
  const [pasteText, setPasteText] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState({ category: 'outros', icon: '💳' });
  const [date, setDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const amountRef = useRef(null);

  useEffect(() => {
    setTimeout(() => amountRef.current?.focus(), 100);
  }, []);

  const handlePaste = (text) => {
    setPasteText(text);
    const extracted = extractAmount(text);
    if (extracted) setAmount(String(extracted).replace('.', ','));
    const detected = detectCategory(text);
    setCategory(detected);
    // Try extract description
    const cleaned = text.replace(/R?\$[\d.,]+/g, '').trim().slice(0, 60);
    if (cleaned) setDescription(cleaned);
    setMode('manual');
  };

  const handleDescriptionChange = (val) => {
    setDescription(val);
    if (val.length > 2) setCategory(detectCategory(val));
  };

  const handleSave = async () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!numAmount || numAmount <= 0) return;
    setSaving(true);
    await addExpense({
      amount: numAmount,
      description: description || category.category,
      category: category.category,
      icon: category.icon,
      date,
    });
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="overlay" onClick={handleOverlayClick}>
      <div className="sheet" style={{ padding: '0 20px' }}>
        <div className="sheet-handle" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Novo gasto</h2>
          <button onClick={onClose} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: 'var(--text2)', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        {/* Mode toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, background: 'var(--surface)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
          <button
            onClick={() => setMode('manual')}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: 13, background: mode === 'manual' ? 'var(--surface3)' : 'transparent', color: mode === 'manual' ? 'var(--text)' : 'var(--text3)' }}
          >
            Manual
          </button>
          <button
            onClick={() => setMode('paste')}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: 13, background: mode === 'paste' ? 'var(--surface3)' : 'transparent', color: mode === 'paste' ? 'var(--text)' : 'var(--text3)' }}
          >
            Colar texto
          </button>
        </div>

        {mode === 'paste' ? (
          <div style={{ marginBottom: 16 }}>
            <textarea
              className="input"
              placeholder="Cole aqui o texto do comprovante, notificação ou descrição do gasto..."
              rows={5}
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
              style={{ resize: 'none' }}
            />
            <button
              className="btn btn-ghost"
              style={{ marginTop: 8, width: '100%' }}
              onClick={() => handlePaste(pasteText)}
            >
              Extrair dados
            </button>
          </div>
        ) : (
          <>
            {/* Amount */}
            <div style={{ marginBottom: 14 }}>
              <label className="label" style={{ display: 'block', marginBottom: 8 }}>Valor</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontFamily: 'var(--mono)' }}>R$</span>
                <input
                  ref={amountRef}
                  className="input mono"
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  style={{ paddingLeft: 48, fontSize: 22, fontWeight: 500 }}
                />
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 14 }}>
              <label className="label" style={{ display: 'block', marginBottom: 8 }}>Descrição</label>
              <input
                className="input"
                type="text"
                placeholder="Ex: almoço, uber, farmácia..."
                value={description}
                onChange={e => handleDescriptionChange(e.target.value)}
              />
            </div>

            {/* Category (auto-detected) */}
            <div style={{ marginBottom: 14 }}>
              <label className="label" style={{ display: 'block', marginBottom: 8 }}>Categoria</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CATEGORIES.slice(0, -1).map(cat => (
                  <button
                    key={cat.category}
                    onClick={() => setCategory(cat)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 20,
                      border: '1px solid',
                      borderColor: category.category === cat.category ? 'var(--accent)' : 'var(--border)',
                      background: category.category === cat.category ? 'var(--accent-dim)' : 'var(--surface)',
                      color: category.category === cat.category ? 'var(--accent)' : 'var(--text2)',
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      transition: 'all 0.15s',
                    }}
                  >
                    {cat.icon} {cat.category}
                  </button>
                ))}
              </div>
            </div>

            {/* Date */}
            <div style={{ marginBottom: 24 }}>
              <label className="label" style={{ display: 'block', marginBottom: 8 }}>Data</label>
              <input
                className="input"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!amount || saving}
              style={{ opacity: (!amount || saving) ? 0.5 : 1 }}
            >
              {saving ? 'Salvando...' : `Registrar ${amount ? `R$ ${amount}` : ''}`}
            </button>
          </>
        )}

        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}
