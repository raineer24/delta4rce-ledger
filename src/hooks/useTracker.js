import { useState, useEffect, useMemo } from 'react';
import { loadInitial, loadSeed } from '../lib/storage';
import { STORAGE_KEY, DEFAULT_BALANCE, DEFAULT_GEAR, SLEEP_GAP_HOURS } from '../lib/constants';
import { getTodayStart, getYesterdayStart, getDayBeforeStart, get7DaysAgo, fmt, nowDateStr, parseSignedInt, parseUnsignedInt } from '../lib/format';
import { calcStats, computeRaidBalances, buildLedgerDays, buildRaidGroups, buildOperatorStats, buildInsights } from '../lib/stats';

const INITIAL = loadSeed() || loadInitial();

export function useTracker() {
  const [raids, setRaids] = useState(INITIAL.raids || []);
  const [transactions, setTransactions] = useState(INITIAL.transactions || []);
  const [balance, setBalance] = useState(typeof INITIAL.balance === 'number' ? INITIAL.balance : DEFAULT_BALANCE);
  const [loadoutCost, setLoadoutCost] = useState(typeof INITIAL.defaultGear === 'number' ? INITIAL.defaultGear : DEFAULT_GEAR);
  const [lastOperator, setLastOperator] = useState(INITIAL.lastOperator || (INITIAL.raids && INITIAL.raids[0] && INITIAL.raids[0].character) || 'Nox');
  const [lastSaved, setLastSaved] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle');

  useEffect(() => {
    setSaveStatus('saving');
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ raids, transactions, balance, defaultGear: loadoutCost, lastOperator, _at: Date.now() }));
    setLastSaved(new Date());
    setSaveStatus('saved');
  }, [raids, transactions, balance, loadoutCost, lastOperator]);

  const addRaid = (data) => {
    const net = parseSignedInt(data.inputValue);
    if (isNaN(net)) return false;
    const gear = loadoutCost;
    const gross = data.extracted ? (parseUnsignedInt(data.grossInput) || null) : null;
    const killsNum = parseUnsignedInt(data.kills) || 0;
    let ts = new Date(`${data.raidDate}T${data.raidTime || '00:00'}`).getTime();
    if (isNaN(ts)) ts = Date.now();
    setRaids((prev) => [{ id: Date.now(), ts, net, gross, gear, kills: killsNum, character: data.character, map: data.map, extracted: data.extracted, date: new Date(ts).toLocaleString() }, ...prev]);
    setLastOperator(data.character);
    return true;
  };
  const removeRaid = (id) => setRaids((prev) => prev.filter((r) => r.id !== id));
  const editRaid = (id, updates) => setRaids((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));

  const saveSession = (data) => {
    const a = parseUnsignedInt(data.sStart), b = parseUnsignedInt(data.sEnd);
    if (isNaN(a) || isNaN(b)) return false;
    const net = (b - a) * 1000;
    const killsNum = parseUnsignedInt(data.sKills) || 0;
    const raidCount = parseUnsignedInt(data.sCount) || 0;
    let ts = new Date(`${data.sDate}T${data.sTime || '00:00'}`).getTime();
    if (isNaN(ts)) ts = Date.now();
    let note = (data.sNote || '').trim();
    if (raidCount > 0) note = note ? `${raidCount} raids · ${note}` : `${raidCount} raids`;
    setRaids((prev) => [{ id: Date.now(), ts, net, gross: null, gear: 0, kills: killsNum, character: 'Session', map: 'Bulk Session', extracted: net >= 0, session: true, raidCount, note, date: new Date(ts).toLocaleString() }, ...prev]);
    setBalance(b * 1000);
    return true;
  };

  const addTransaction = (type, amountStr, isCost) => {
    let amount = parseSignedInt(amountStr);
    if (isNaN(amount)) return false;
    amount = isCost ? -Math.abs(amount) : Math.abs(amount);
    setTransactions((prev) => [{ id: Date.now(), ts: Date.now(), type, amount, date: new Date().toLocaleString() }, ...prev]);
    setBalance((b) => b + amount);
    return true;
  };
  const removeTransaction = (id) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setBalance((b) => b - tx.amount);
  };
  const syncBalance = (newBalK) => {
    const k = parseUnsignedInt(newBalK);
    if (isNaN(k)) return;
    const newBal = k * 1000; const delta = newBal - balance;
    if (delta === 0) return;
    setTransactions((prev) => [{ id: Date.now(), ts: Date.now(), type: 'Sync ⬡', amount: delta, date: new Date().toLocaleString() }, ...prev]);
    setBalance(newBal);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ app: STORAGE_KEY, _at: Date.now(), _atLabel: new Date().toLocaleString(), raids, transactions, balance, defaultGear: loadoutCost, lastOperator }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `df-tracker-${nowDateStr()}.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  const importBackup = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (!Array.isArray(d.raids)) throw new Error('bad');
        if (!window.confirm(`Restore ${d.raids.length} raids · balance ${fmt(d.balance)}?\n\nThis OVERWRITES current data.`)) return;
        setRaids(d.raids);
        setTransactions(Array.isArray(d.transactions) ? d.transactions : []);
        setBalance(typeof d.balance === 'number' ? d.balance : DEFAULT_BALANCE);
        setLoadoutCost(typeof d.defaultGear === 'number' ? d.defaultGear : DEFAULT_GEAR);
        setLastOperator(d.lastOperator || (d.raids[0] && d.raids[0].character) || 'Nox');
      } catch { window.alert('Invalid backup file.'); }
    };
    reader.readAsText(file);
  };
  const resetAll = () => {
    if (!window.confirm('Clear ALL records, transactions, and reset balance?')) return;
    setRaids([]); setTransactions([]); setBalance(DEFAULT_BALANCE); setLoadoutCost(DEFAULT_GEAR);
  };

  const todayStart = getTodayStart();
  const yesterdayStart = getYesterdayStart();
  const dayBeforeStart = getDayBeforeStart();
  const sevenDaysAgo = get7DaysAgo();

  const count = raids.filter((r) => !r.session).length;
  const todayRaids = raids.filter((r) => (r.ts || new Date(r.date).getTime()) >= todayStart.getTime());
  const weeklyRaids = raids.filter((r) => (r.ts || new Date(r.date).getTime()) >= sevenDaysAgo.getTime());
  const yesterdayRaids = raids.filter((r) => { const ts = r.ts || new Date(r.date).getTime(); return ts >= yesterdayStart.getTime() && ts < todayStart.getTime(); });
  const dayBeforeRaids = raids.filter((r) => { const ts = r.ts || new Date(r.date).getTime(); return ts >= dayBeforeStart.getTime() && ts < yesterdayStart.getTime(); });

  const todayStats = calcStats(todayRaids);
  const weeklyStats = calcStats(weeklyRaids);
  const allStats = calcStats(raids);
  const yesterdayStats = calcStats(yesterdayRaids);
  const dayBeforeStats = calcStats(dayBeforeRaids);

  const todayCount = todayRaids.filter((r) => !r.session).length;
  const yesterdayCount = yesterdayRaids.filter((r) => !r.session).length;
  const dayBeforeCount = dayBeforeRaids.filter((r) => !r.session).length;
  const weeklyCount = weeklyRaids.filter((r) => !r.session).length;

  const todayExtractionRate = todayCount ? ((todayStats.extractions / todayCount) * 100).toFixed(1) : '0.0';
  const yesterdayExtRate = yesterdayCount ? ((yesterdayStats.extractions / yesterdayCount) * 100).toFixed(0) : '—';
  const dayBeforeExtRate = dayBeforeCount ? ((dayBeforeStats.extractions / dayBeforeCount) * 100).toFixed(0) : '—';
  const weeklyExtRate = weeklyCount ? ((weeklyStats.extractions / weeklyCount) * 100).toFixed(1) : '0.0';

  const todayDeaths = todayCount - todayStats.extractions;
  const todayKd = todayDeaths > 0 ? (Number.isInteger(todayStats.kills / todayDeaths) ? String(todayStats.kills / todayDeaths) : (todayStats.kills / todayDeaths).toFixed(2)) : String(todayStats.kills);
  const weekLabel = `Last 7 Days`;
  const avgExtractedValue = allStats.lootCount ? Math.round(allStats.loot / allStats.lootCount) : null;
  const weekAvgLoot = weeklyStats.lootCount ? Math.round(weeklyStats.loot / weeklyStats.lootCount) : null;
  const raidBalances = useMemo(() => computeRaidBalances(raids, transactions, balance), [raids, transactions, balance]);
  const ledgerDays = useMemo(() => buildLedgerDays(raids, transactions, balance), [raids, transactions, balance]);
  const raidGroups = useMemo(() => buildRaidGroups(raids, SLEEP_GAP_HOURS), [raids]);
  const operatorStats = useMemo(() => buildOperatorStats(raids), [raids]);
  const LEGACY_RAIDS = 418;
const LEGACY_DAYS = 25;

const avgDaily = useMemo(() => {
  const actualRaids = raids.filter((r) => !r.session);
  const totalRaids = actualRaids.length + LEGACY_RAIDS;
  const appDays = actualRaids.length > 0 ? Math.max(1, Math.ceil((Math.max(...actualRaids.map((r) => r.ts || new Date(r.date).getTime())) - Math.min(...actualRaids.map((r) => r.ts || new Date(r.date).getTime()))) / 86400000)) : 0;
  const totalDays = LEGACY_DAYS + appDays;
  return totalRaids / totalDays;
}, [raids]);

const insights = useMemo(() => {
  const base = buildInsights(raids, balance);
  return { ...base, avgDaily };
}, [raids, balance, avgDaily]);
  const txNet = transactions.reduce((s, t) => s + t.amount, 0);

  return { raids, transactions, balance, loadoutCost, setLoadoutCost, lastOperator, lastSaved, saveStatus,
    addRaid, removeRaid, editRaid, saveSession, addTransaction, removeTransaction, syncBalance,
    exportBackup, importBackup, resetAll,
    count, todayStats, weeklyStats, allStats, todayCount, todayExtractionRate, todayKd,
    yesterdayStats, dayBeforeStats, yesterdayCount, dayBeforeCount, yesterdayExtRate, dayBeforeExtRate,
    weeklyCount, weeklyExtRate, weekLabel, avgExtractedValue, weekAvgLoot, raidBalances, ledgerDays, raidGroups, operatorStats, insights, txNet };
}
