import { STORAGE_KEY, OLD_KEY, DEFAULT_BALANCE, DEFAULT_GEAR } from './constants';

export function loadInitial() {
  let cur = {}; try { cur = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch {}
  const newHasData = (Array.isArray(cur.raids) && cur.raids.length > 0) || (Array.isArray(cur.transactions) && cur.transactions.length > 0);
  if (newHasData) return cur;
  let old = {}; try { old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}'); } catch {}
  if (Array.isArray(old.raids) && old.raids.length > 0) {
    return {
      raids: old.raids, transactions: [],
      balance: typeof old.balance === 'number' ? old.balance : DEFAULT_BALANCE,
      defaultGear: typeof old.defaultGear === 'number' ? old.defaultGear : DEFAULT_GEAR,
    };
  }
  return cur;
}

// Optional ?seed= URL loader (base64 JSON) — safe no-op if absent
export function loadSeed() {
  try {
    const s = new URLSearchParams(window.location.search).get('seed');
    if (!s) return null;
    const d = JSON.parse(atob(s));
    if (Array.isArray(d.raids)) return d;
  } catch {}
  return null;
}