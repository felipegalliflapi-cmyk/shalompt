// src/store/AppContext.jsx
import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import * as db from '../utils/db';
import { monthKey, todayISO, calculateFinancials, generateId } from '../utils/finance';

const AppContext = createContext(null);

const initialState = {
  loading: true,
  incomes: [],
  expenses: [],
  fixedExpenses: [],
  financials: null,
  currentMonthKey: monthKey(),
  activeTab: 'dashboard',
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, ...action.payload, loading: false };
    case 'SET_INCOMES':
      return { ...state, incomes: action.payload };
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    case 'SET_FIXED':
      return { ...state, fixedExpenses: action.payload };
    case 'SET_FINANCIALS':
      return { ...state, financials: action.payload };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_MONTH':
      return { ...state, currentMonthKey: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const recalculate = useCallback((incomes, expenses, fixedExpenses) => {
    const financials = calculateFinancials(incomes, expenses, fixedExpenses);
    dispatch({ type: 'SET_FINANCIALS', payload: financials });
  }, []);

  // Initialize DB and load data
  useEffect(() => {
    async function init() {
      await db.initDB();
      const mk = monthKey();
      const [incomes, expenses, fixed] = await Promise.all([
        db.getIncomeByMonth(mk),
        db.getAllExpenses(),
        db.getFixedExpenses(),
      ]);
      const financials = calculateFinancials(incomes, expenses, fixed);
      dispatch({
        type: 'INIT',
        payload: { incomes, expenses, fixedExpenses: fixed, financials, currentMonthKey: mk }
      });
    }
    init();
  }, []);

  // --- Income actions ---
  const addIncome = useCallback(async (income) => {
    const entry = { ...income, id: generateId(), monthKey: monthKey(income.date) };
    await db.addIncome(entry);
    const mk = monthKey();
    const incomes = await db.getIncomeByMonth(mk);
    dispatch({ type: 'SET_INCOMES', payload: incomes });
    recalculate(incomes, state.expenses, state.fixedExpenses);
    return entry;
  }, [state.expenses, state.fixedExpenses, recalculate]);

  const deleteIncome = useCallback(async (id) => {
    await db.deleteIncome(id);
    const mk = monthKey();
    const incomes = await db.getIncomeByMonth(mk);
    dispatch({ type: 'SET_INCOMES', payload: incomes });
    recalculate(incomes, state.expenses, state.fixedExpenses);
  }, [state.expenses, state.fixedExpenses, recalculate]);

  // --- Expense actions ---
  const addExpense = useCallback(async (expense) => {
    const entry = { ...expense, id: generateId() };
    await db.addExpense(entry);
    const expenses = await db.getAllExpenses();
    dispatch({ type: 'SET_EXPENSES', payload: expenses });
    recalculate(state.incomes, expenses, state.fixedExpenses);
    return entry;
  }, [state.incomes, state.fixedExpenses, recalculate]);

  const deleteExpense = useCallback(async (id) => {
    await db.deleteExpense(id);
    const expenses = await db.getAllExpenses();
    dispatch({ type: 'SET_EXPENSES', payload: expenses });
    recalculate(state.incomes, expenses, state.fixedExpenses);
  }, [state.incomes, state.fixedExpenses, recalculate]);

  // --- Fixed expense actions ---
  const addFixedExpense = useCallback(async (fe) => {
    const entry = { ...fe, id: generateId() };
    await db.saveFixedExpense(entry);
    const fixed = await db.getFixedExpenses();
    dispatch({ type: 'SET_FIXED', payload: fixed });
    recalculate(state.incomes, state.expenses, fixed);
    return entry;
  }, [state.incomes, state.expenses, recalculate]);

  const deleteFixedExpense = useCallback(async (id) => {
    await db.deleteFixedExpense(id);
    const fixed = await db.getFixedExpenses();
    dispatch({ type: 'SET_FIXED', payload: fixed });
    recalculate(state.incomes, state.expenses, fixed);
  }, [state.incomes, state.expenses, recalculate]);

  const setTab = useCallback((tab) => {
    dispatch({ type: 'SET_TAB', payload: tab });
  }, []);

  const value = {
    ...state,
    addIncome,
    deleteIncome,
    addExpense,
    deleteExpense,
    addFixedExpense,
    deleteFixedExpense,
    setTab,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
