// src/utils/finance.js

export function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export function monthKey(date = new Date()) {
  const d = typeof date === 'string' ? new Date(date + 'T12:00:00') : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatCurrency(value, compact = false) {
  if (compact && Math.abs(value) >= 1000) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency', currency: 'BRL',
      notation: 'compact', maximumFractionDigits: 1
    }).format(value);
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL',
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(value);
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function formatDateFull(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function daysBetween(startISO, endISO) {
  const start = new Date(startISO + 'T12:00:00');
  const end = new Date(endISO + 'T12:00:00');
  return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

export function daysUntil(isoDate) {
  return daysBetween(todayISO(), isoDate);
}

/**
 * Core financial calculation engine
 * 
 * @param {Array} incomes - income entries for current month (sorted by date)
 * @param {Array} expenses - all expense records
 * @param {Array} fixedExpenses - recurring fixed expenses
 * @returns {Object} financial summary
 */
export function calculateFinancials(incomes, expenses, fixedExpenses) {
  const today = todayISO();
  const mk = monthKey();
  
  // Sort incomes by date
  const sortedIncomes = [...incomes].sort((a, b) => a.date.localeCompare(b.date));
  
  // Money already received (date <= today)
  const receivedIncomes = sortedIncomes.filter(i => i.date <= today);
  const pendingIncomes = sortedIncomes.filter(i => i.date > today);
  
  const totalReceived = receivedIncomes.reduce((s, i) => s + i.amount, 0);
  
  // Next income
  const nextIncome = pendingIncomes[0] || null;
  
  // Fixed expenses due this month (by charge day)
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  
  const fixedThisMonth = fixedExpenses.map(fe => {
    const chargeDay = Math.min(fe.chargeDay, daysInMonth);
    const chargeDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(chargeDay).padStart(2, '0')}`;
    return { ...fe, chargeDate, isDue: chargeDate <= today };
  });
  
  const fixedDue = fixedThisMonth.filter(fe => fe.isDue).reduce((s, fe) => s + fe.amount, 0);
  const fixedPending = fixedThisMonth.filter(fe => !fe.isDue).reduce((s, fe) => s + fe.amount, 0);
  
  // Variable expenses this month
  const startOfMonth = `${mk}-01`;
  const endOfMonth = `${mk}-${String(daysInMonth).padStart(2, '0')}`;
  
  const monthExpenses = expenses.filter(e => e.date >= startOfMonth && e.date <= endOfMonth);
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  
  // Available balance = received - spent (fixed already counted in spent)
  const balance = totalReceived - totalSpent;
  
  // Spendable = balance - pending fixed expenses
  const spendable = Math.max(0, balance - fixedPending);
  
  // Days until next income (or end of month)
  let periodEnd = endOfMonth;
  let daysRemaining = 1;
  
  if (nextIncome) {
    // Period is from today to day before next income
    const nextDate = new Date(nextIncome.date + 'T12:00:00');
    const periodEndDate = new Date(nextDate);
    periodEndDate.setDate(periodEndDate.getDate() - 1);
    periodEnd = periodEndDate.toISOString().split('T')[0];
  }
  
  daysRemaining = Math.max(1, daysBetween(today, periodEnd) + 1);
  
  // Daily budget
  const dailyBudget = spendable / daysRemaining;
  
  // Today's spend
  const todayExpenses = expenses.filter(e => e.date === today);
  const todaySpent = todayExpenses.reduce((s, e) => s + e.amount, 0);
  
  // Spending velocity (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoISO = sevenDaysAgo.toISOString().split('T')[0];
  const recentExpenses = expenses.filter(e => e.date >= sevenDaysAgoISO && e.date <= today);
  const avgDailySpend = recentExpenses.length > 0
    ? recentExpenses.reduce((s, e) => s + e.amount, 0) / 7
    : 0;
  
  // Projection: will money last?
  const projectedTotal = avgDailySpend * daysRemaining;
  const healthScore = spendable > 0 ? Math.min(100, Math.round((spendable / (projectedTotal || spendable)) * 100)) : 0;
  
  return {
    totalReceived,
    totalSpent,
    balance,
    spendable,
    dailyBudget,
    todaySpent,
    fixedDue,
    fixedPending,
    nextIncome,
    daysRemaining,
    periodEnd,
    avgDailySpend,
    healthScore,
    monthExpenses,
    receivedIncomes,
    pendingIncomes,
    fixedThisMonth,
  };
}

// Category detection from text
const CATEGORY_PATTERNS = [
  { category: 'alimentação', keywords: ['ifood', 'restaurante', 'lanche', 'pizza', 'comida', 'almoço', 'jantar', 'café', 'mercado', 'supermercado', 'padaria', 'açougue', 'pão', 'marmita', 'delivery', 'mc', 'burger', 'subway', 'sushi'], icon: '🍽️' },
  { category: 'transporte', keywords: ['uber', '99', 'táxi', 'gasolina', 'combustível', 'posto', 'ônibus', 'metrô', 'estacionamento', 'pedágio', 'moto', 'carro'], icon: '🚗' },
  { category: 'saúde', keywords: ['farmácia', 'remédio', 'consulta', 'médico', 'dentista', 'exame', 'hospital', 'clínica', 'plano de saúde', 'academia', 'suplemento'], icon: '💊' },
  { category: 'lazer', keywords: ['cinema', 'netflix', 'spotify', 'prime', 'disney', 'youtube', 'jogo', 'show', 'teatro', 'parque', 'viagem', 'hotel', 'airbnb'], icon: '🎬' },
  { category: 'compras', keywords: ['amazon', 'shein', 'mercadolivre', 'shopee', 'roupa', 'sapato', 'eletrônico', 'celular', 'loja', 'shopping'], icon: '🛍️' },
  { category: 'moradia', keywords: ['aluguel', 'condomínio', 'iptu', 'água', 'luz', 'energia', 'internet', 'gás', 'manutenção'], icon: '🏠' },
  { category: 'educação', keywords: ['curso', 'faculdade', 'escola', 'livro', 'mensalidade', 'udemy', 'alura', 'aula'], icon: '📚' },
  { category: 'outros', keywords: [], icon: '💳' },
];

export function detectCategory(text) {
  const lower = text.toLowerCase();
  for (const cat of CATEGORY_PATTERNS) {
    if (cat.keywords.some(k => lower.includes(k))) {
      return { category: cat.category, icon: cat.icon };
    }
  }
  return { category: 'outros', icon: '💳' };
}

export function extractAmount(text) {
  // Try to extract currency amount from pasted text
  const patterns = [
    /R\$\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/,
    /(\d{1,3}(?:\.\d{3})*,\d{2})/,
    /(\d+(?:\.\d{2})?)/,
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const raw = match[1].replace(/\./g, '').replace(',', '.');
      const val = parseFloat(raw);
      if (!isNaN(val) && val > 0) return val;
    }
  }
  return null;
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const CATEGORIES = CATEGORY_PATTERNS;
