// src/utils/db.js
// IndexedDB wrapper for persistent storage

const DB_NAME = 'finflow_db';
const DB_VERSION = 1;

let db = null;

export async function initDB() {
  if (db) return db;
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      
      if (!database.objectStoreNames.contains('income')) {
        const incomeStore = database.createObjectStore('income', { keyPath: 'id' });
        incomeStore.createIndex('monthKey', 'monthKey', { unique: false });
        incomeStore.createIndex('date', 'date', { unique: false });
      }
      
      if (!database.objectStoreNames.contains('expenses')) {
        const expenseStore = database.createObjectStore('expenses', { keyPath: 'id' });
        expenseStore.createIndex('date', 'date', { unique: false });
        expenseStore.createIndex('category', 'category', { unique: false });
      }
      
      if (!database.objectStoreNames.contains('fixedExpenses')) {
        database.createObjectStore('fixedExpenses', { keyPath: 'id' });
      }
      
      if (!database.objectStoreNames.contains('settings')) {
        database.createObjectStore('settings', { keyPath: 'key' });
      }
    };
    
    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };
    
    request.onerror = () => reject(request.error);
  });
}

async function getDB() {
  if (!db) await initDB();
  return db;
}

async function txn(storeName, mode, fn) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = fn(store);
    if (result && typeof result.then === 'function') {
      result.then(resolve).catch(reject);
    }
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
  });
}

function req(idbRequest) {
  return new Promise((resolve, reject) => {
    idbRequest.onsuccess = () => resolve(idbRequest.result);
    idbRequest.onerror = () => reject(idbRequest.error);
  });
}

// ---- Income ----
export async function addIncome(income) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('income', 'readwrite');
    const store = tx.objectStore('income');
    const r = store.put(income);
    r.onsuccess = () => resolve(income);
    r.onerror = () => reject(r.error);
  });
}

export async function getIncomeByMonth(monthKey) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('income', 'readonly');
    const store = tx.objectStore('income');
    const index = store.index('monthKey');
    const r = index.getAll(monthKey);
    r.onsuccess = () => resolve(r.result || []);
    r.onerror = () => reject(r.error);
  });
}

export async function deleteIncome(id) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('income', 'readwrite');
    const store = tx.objectStore('income');
    const r = store.delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
}

// ---- Expenses ----
export async function addExpense(expense) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('expenses', 'readwrite');
    const store = tx.objectStore('expenses');
    const r = store.put(expense);
    r.onsuccess = () => resolve(expense);
    r.onerror = () => reject(r.error);
  });
}

export async function getExpensesByDateRange(startDate, endDate) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('expenses', 'readonly');
    const store = tx.objectStore('expenses');
    const r = store.getAll();
    r.onsuccess = () => {
      const all = r.result || [];
      const filtered = all.filter(e => e.date >= startDate && e.date <= endDate);
      resolve(filtered.sort((a, b) => b.date.localeCompare(a.date)));
    };
    r.onerror = () => reject(r.error);
  });
}

export async function getAllExpenses() {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('expenses', 'readonly');
    const store = tx.objectStore('expenses');
    const r = store.getAll();
    r.onsuccess = () => resolve((r.result || []).sort((a, b) => b.date.localeCompare(a.date)));
    r.onerror = () => reject(r.error);
  });
}

export async function deleteExpense(id) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('expenses', 'readwrite');
    const store = tx.objectStore('expenses');
    const r = store.delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
}

// ---- Fixed Expenses ----
export async function getFixedExpenses() {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('fixedExpenses', 'readonly');
    const store = tx.objectStore('fixedExpenses');
    const r = store.getAll();
    r.onsuccess = () => resolve(r.result || []);
    r.onerror = () => reject(r.error);
  });
}

export async function saveFixedExpense(fe) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('fixedExpenses', 'readwrite');
    const store = tx.objectStore('fixedExpenses');
    const r = store.put(fe);
    r.onsuccess = () => resolve(fe);
    r.onerror = () => reject(r.error);
  });
}

export async function deleteFixedExpense(id) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('fixedExpenses', 'readwrite');
    const store = tx.objectStore('fixedExpenses');
    const r = store.delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
}

// ---- Settings ----
export async function getSetting(key) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('settings', 'readonly');
    const store = tx.objectStore('settings');
    const r = store.get(key);
    r.onsuccess = () => resolve(r.result ? r.result.value : null);
    r.onerror = () => reject(r.error);
  });
}

export async function setSetting(key, value) {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('settings', 'readwrite');
    const store = tx.objectStore('settings');
    const r = store.put({ key, value });
    r.onsuccess = () => resolve(value);
    r.onerror = () => reject(r.error);
  });
}
