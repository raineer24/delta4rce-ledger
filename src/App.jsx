import { useState, useEffect, useMemo } from 'react';
import './App.css';

const STORAGE_KEY = 'df_raid_tracker_v2';
const OLD_KEY = 'df_raid_tracker_v1';
const DEFAULT_BALANCE = 15340000;
const DEFAULT_GEAR = 328730;
const SLEEP_GAP_HOURS = 6; // Gap threshold for sleep detection (adjust if needed)

// --- Formatters ---
const fmt = (n) => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('en-US');
const fmtM = (n) =>
  (n < 0 ? '-' : '') + (Math.abs(n) / 1_000_000).toFixed(1) + 'M';
const fmtTime = (ts) =>
  new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
const fmtDay = (ts) =>
  new Date(ts).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
const isExtracted = (r) =>
  r.extracted !== undefined ? r.extracted : r.net >= 0;

// --- Date Helpers ---
const pad = (x) => String(x).padStart(2, '0');
const nowDateStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const nowTimeStr = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const getWeekStart = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};
const getTodayStart = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// --- UI Helpers ---
const mapShort = (m) =>
  (m || '').replace('Zero Dam - ', '').replace('Bulk Session', 'Session');
const raidTs = (r) => r.ts || new Date(r.date).getTime();
const fmtDT = (ts) => {
  const d = new Date(ts);
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${fmtTime(ts)}`;
};

// --- Auto-Migration ---
function loadInitial() {
  let cur = {};
  try {
    cur = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {}
  const newHasData =
    (Array.isArray(cur.raids) && cur.raids.length > 0) ||
    (Array.isArray(cur.transactions) && cur.transactions.length > 0);
  if (newHasData) return cur;
  let old = {};
  try {
    old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
  } catch {}
  if (Array.isArray(old.raids) && old.raids.length > 0) {
    return {
      raids: old.raids,
      transactions: [],
      balance: typeof old.balance === 'number' ? old.balance : DEFAULT_BALANCE,
      defaultGear:
        typeof old.defaultGear === 'number' ? old.defaultGear : DEFAULT_GEAR,
    };
  }
  return cur;
}

const INITIAL = loadInitial();

export default function App() {
  const [raids, setRaids] = useState(INITIAL.raids || []);
  const [transactions, setTransactions] = useState(INITIAL.transactions || []);
  const [balance, setBalance] = useState(
    typeof INITIAL.balance === 'number' ? INITIAL.balance : DEFAULT_BALANCE
  );
  const [defaultGear, setDefaultGear] = useState(
    typeof INITIAL.defaultGear === 'number' ? INITIAL.defaultGear : DEFAULT_GEAR
  );

  // Raid Input States
  const [inputValue, setInputValue] = useState('');
  const [grossInput, setGrossInput] = useState('');
  const [kills, setKills] = useState('');
  const [gearValue, setGearValue] = useState(String(defaultGear));
  const [character, setCharacter] = useState('Nox');
  const [map, setMap] = useState('Zero Dam - Easy');
  const [extracted, setExtracted] = useState(true);
  const [raidDate, setRaidDate] = useState(nowDateStr());
  const [raidTime, setRaidTime] = useState(nowTimeStr());

  // --- Session Modal States ---
  const [showSession, setShowSession] = useState(false);
  const [sStart, setSStart] = useState('');
  const [sEnd, setSEnd] = useState('');
  const [sDate, setSDate] = useState(nowDateStr());
  const [sTime, setSTime] = useState(nowTimeStr());
  const [sKills, setSKills] = useState('');
  const [sCount, setSCount] = useState('');
  const [sNote, setSNote] = useState('');

  const [showLedger, setShowLedger] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle');

  // --- Collapsible UI States ---
  const [txExpanded, setTxExpanded] = useState(false);
  const [txAll, setTxAll] = useState(false);
  const [dayOpen, setDayOpen] = useState({});

  // --- Persist to LocalStorage ---
  useEffect(() => {
    setSaveStatus('saving');
    const payload = {
      raids,
      transactions,
      balance,
      defaultGear,
      _at: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setLastSaved(new Date());
    setSaveStatus('saved');
  }, [raids, transactions, balance, defaultGear]);

  // --- Esc closes modals ---
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowSession(false);
        setShowLedger(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // --- Raid Logic ---
  const addRaid = () => {
    const net = parseInt(
      inputValue.replace(/[−–—]/g, '-').replace(/[^0-9-]/g, ''),
      10
    );
    if (isNaN(net)) return;
    const gear = parseInt(gearValue.replace(/[^0-9]/g, ''), 10) || 0;
    const gross = extracted
      ? parseInt(grossInput.replace(/[^0-9]/g, ''), 10) || null
      : null;
    const killsNum = parseInt(kills, 10) || 0;

    if (killsNum > 999) {
      if (
        !window.confirm(
          `Kills looks wrong (${killsNum}). Click OK to reset to 0, Cancel to abort.`
        )
      )
        return;
      setKills('');
    }

    let ts = new Date(`${raidDate}T${raidTime || '00:00'}`).getTime();
    if (isNaN(ts)) ts = Date.now();

    setRaids((prev) => [
      {
        id: Date.now(),
        ts,
        net,
        gross,
        gear,
        kills: killsNum,
        character,
        map,
        extracted,
        date: new Date(ts).toLocaleString(),
      },
      ...prev,
    ]);

    setDefaultGear(gear);
    setInputValue('');
    setGrossInput('');
    setKills('');
    setExtracted(true);
    setRaidDate(nowDateStr());
    setRaidTime(nowTimeStr());
  };

  const autoFillGear = () => {
    const net = parseInt(
      inputValue.replace(/[−–—]/g, '-').replace(/[^0-9-]/g, ''),
      10
    );
    if (isNaN(net)) {
      window.alert('Type the Net first.');
      return;
    }
    let g;
    if (extracted) {
      const loot = parseInt(grossInput.replace(/[^0-9]/g, ''), 10);
      if (isNaN(loot)) {
        window.alert('Type the Extracted Value first (or toggle Died).');
        return;
      }
      g = loot - net;
    } else {
      g = -net;
    }
    setGearValue(String(Math.max(0, g)));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addRaid();
  };
  const removeRaid = (id) => {
    setRaids((prev) => prev.filter((r) => r.id !== id));
  };

  const editRaid = (id) => {
    const raid = raids.find((r) => r.id === id);
    if (!raid) return;
    const choice = window.prompt(
      `EDIT RAID\n\n1: Kills (current ${
        raid.kills
      })\n2: Toggle Extracted (current ${
        raid.extracted ? 'YES' : 'NO'
      })\n3: Extracted Value (current ${
        raid.gross != null ? fmt(raid.gross) : 'none'
      })\n4: Gear (current ${fmt(raid.gear || 0)})\n\nEnter 1-4:`,
      ''
    );
    if (choice === '1') {
      const val = window.prompt('New Kills:', String(raid.kills));
      if (val !== null) {
        const num = parseInt(val, 10);
        if (!isNaN(num))
          setRaids((prev) =>
            prev.map((r) => (r.id === id ? { ...r, kills: num } : r))
          );
        else window.alert('Invalid number.');
      }
    } else if (choice === '2') {
      setRaids((prev) =>
        prev.map((r) => (r.id === id ? { ...r, extracted: !r.extracted } : r))
      );
      window.alert(`Status: ${!raid.extracted ? 'EXTRACTED' : 'DIED'}`);
    } else if (choice === '3') {
      const val = window.prompt(
        'Extracted Value (e.g. 185014):',
        raid.gross != null ? String(raid.gross) : ''
      );
      if (val !== null) {
        const num = parseInt(val.replace(/[^0-9]/g, ''), 10);
        if (!isNaN(num))
          setRaids((prev) =>
            prev.map((r) => (r.id === id ? { ...r, gross: num } : r))
          );
        else if (val.trim() === '')
          setRaids((prev) =>
            prev.map((r) => (r.id === id ? { ...r, gross: null } : r))
          );
        else window.alert('Invalid number.');
      }
    } else if (choice === '4') {
      const val = window.prompt(
        'Gear value (e.g. 58000):',
        String(raid.gear || 0)
      );
      if (val !== null) {
        const num = parseInt(val.replace(/[^0-9]/g, ''), 10);
        if (!isNaN(num))
          setRaids((prev) =>
            prev.map((r) => (r.id === id ? { ...r, gear: num } : r))
          );
        else window.alert('Invalid number.');
      }
    }
  };

  // --- Session Summary ---
  const openSession = () => {
    const k = String(Math.round(balance / 1000));
    setSStart(k);
    setSEnd(k);
    setSDate(nowDateStr());
    setSTime(nowTimeStr());
    setSKills('');
    setSCount('');
    setSNote('');
    setShowSession(true);
  };

  const sessionNet = useMemo(() => {
    const a = parseInt(String(sStart).replace(/[^0-9]/g, ''), 10);
    const b = parseInt(String(sEnd).replace(/[^0-9]/g, ''), 10);
    if (isNaN(a) || isNaN(b)) return null;
    return (b - a) * 1000;
  }, [sStart, sEnd]);

  const saveSession = () => {
    const a = parseInt(String(sStart).replace(/[^0-9]/g, ''), 10);
    const b = parseInt(String(sEnd).replace(/[^0-9]/g, ''), 10);
    if (isNaN(a) || isNaN(b)) {
      window.alert('Enter both balances in K (e.g., 15340).');
      return;
    }
    const net = (b - a) * 1000;
    const killsNum = parseInt(String(sKills).replace(/[^0-9]/g, ''), 10) || 0;
    const raidCount = parseInt(String(sCount).replace(/[^0-9]/g, ''), 10) || 0;
    let ts = new Date(`${sDate}T${sTime || '00:00'}`).getTime();
    if (isNaN(ts)) ts = Date.now();

    let finalNote = sNote.trim();
    if (raidCount > 0)
      finalNote = finalNote
        ? `${raidCount} raids · ${finalNote}`
        : `${raidCount} raids`;

    setRaids((prev) => [
      {
        id: Date.now(),
        ts,
        net,
        gross: null,
        gear: 0,
        kills: killsNum,
        character: 'Session',
        map: 'Bulk Session',
        extracted: net >= 0,
        session: true,
        raidCount,
        note: finalNote,
        date: new Date(ts).toLocaleString(),
      },
      ...prev,
    ]);
    setBalance(b * 1000);
    setShowSession(false);
  };

  // --- Transactions ---
  const addTransaction = () => {
    const type = window.prompt(
      'What was this?\n(e.g. Pharmacy/Craft OE2, Blacksite Upgrade, Armor Repair, Gear Purchase, Market Sale)',
      'Pharmacy / Craft'
    );
    if (!type) return;
    const isCost = window.confirm(
      'Is this a COST (alloys leaving your balance)?\n\nOK = Expense (−)\nCancel = Income (+)'
    );
    const amountStr = window.prompt(
      'Amount (just the number, e.g. 10027):',
      ''
    );
    if (amountStr === null) return;
    let amount = parseInt(
      amountStr.replace(/[−–—]/g, '-').replace(/[^0-9]/g, ''),
      10
    );
    if (isNaN(amount)) {
      window.alert('Enter a number like 10027.');
      return;
    }
    amount = isCost ? -Math.abs(amount) : Math.abs(amount);
    setTransactions((prev) => [
      {
        id: Date.now(),
        ts: Date.now(),
        type: type.trim(),
        amount,
        date: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    setBalance((b) => b + amount);
  };

  const removeTransaction = (id) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setBalance((b) => b - tx.amount);
  };

  const syncBalance = () => {
    const v = window.prompt(
      'Current in-game balance (K, e.g., 15340):',
      String(Math.round(balance / 1000))
    );
    if (v === null) return;
    const k = parseInt(v.replace(/[^0-9]/g, ''), 10);
    if (isNaN(k)) return;
    const newBal = k * 1000;
    const delta = newBal - balance;
    if (delta === 0) return;
    setTransactions((prev) => [
      {
        id: Date.now(),
        ts: Date.now(),
        type: 'Sync ⬡',
        amount: delta,
        date: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    setBalance(newBal);
  };

  // --- Backup / Restore ---
  const exportBackup = () => {
    const payload = {
      app: STORAGE_KEY,
      _at: Date.now(),
      _atLabel: new Date().toLocaleString(),
      raids,
      transactions,
      balance,
      defaultGear,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `df-tracker-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importBackup = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (!Array.isArray(d.raids)) throw new Error('bad');
        if (
          !window.confirm(
            `Restore ${d.raids.length} raids · balance ${fmt(
              d.balance
            )}?\n\nThis OVERWRITES current data.`
          )
        )
          return;
        setRaids(d.raids);
        setTransactions(Array.isArray(d.transactions) ? d.transactions : []);
        setBalance(typeof d.balance === 'number' ? d.balance : DEFAULT_BALANCE);
        setDefaultGear(
          typeof d.defaultGear === 'number' ? d.defaultGear : DEFAULT_GEAR
        );
      } catch {
        window.alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetAll = () => {
    if (!window.confirm('Clear ALL records, transactions, and reset balance?'))
      return;
    setRaids([]);
    setTransactions([]);
    setBalance(DEFAULT_BALANCE);
    setDefaultGear(DEFAULT_GEAR);
  };

  // --- Stats ---
  const calcStats = (list) =>
    list.reduce(
      (acc, r) => {
        acc.total += r.net;
        if (r.net >= 0) acc.profit += r.net;
        else acc.loss += r.net;
        if (r.session) return acc;
        acc.kills += r.kills;
        acc.gear += r.gear || 0;
        acc.gross += r.net > 0 ? r.net : 0;
        if (isExtracted(r)) {
          acc.extractions += 1;
          if (r.gross != null) {
            acc.loot += r.gross;
            acc.lootCount += 1;
          }
        }
        if (r.net >= 0) acc.wins += 1;
        else acc.losses += 1;
        return acc;
      },
      {
        total: 0,
        gross: 0,
        profit: 0,
        loss: 0,
        wins: 0,
        losses: 0,
        kills: 0,
        extractions: 0,
        gear: 0,
        loot: 0,
        lootCount: 0,
      }
    );

  const todayStart = getTodayStart();
  const weekStart = getWeekStart();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const count = raids.filter((r) => !r.session).length;
  const todayRaids = raids.filter(
    (r) => (r.ts || new Date(r.date).getTime()) >= todayStart.getTime()
  );
  const weeklyRaids = raids.filter(
    (r) => (r.ts || new Date(r.date).getTime()) >= weekStart.getTime()
  );

  const todayStats = calcStats(todayRaids);
  const weeklyStats = calcStats(weeklyRaids);
  const allStats = calcStats(raids);

  const todayCount = todayRaids.filter((r) => !r.session).length;
  const todayExtractionRate = todayCount
    ? ((todayStats.extractions / todayCount) * 100).toFixed(1)
    : '0.0';
  const todayDeaths = todayCount - todayStats.extractions;
  const todayKd =
    todayDeaths > 0
      ? Number.isInteger(todayStats.kills / todayDeaths)
        ? String(todayStats.kills / todayDeaths)
        : (todayStats.kills / todayDeaths).toFixed(2)
      : String(todayStats.kills);
  const weekLabel = `${weekStart.getMonth() + 1}.${weekStart.getDate()}-${
    weekEnd.getMonth() + 1
  }.${weekEnd.getDate()}`;

  const avgExtractedValue = allStats.lootCount
    ? Math.round(allStats.loot / allStats.lootCount)
    : null;
  const weekAvgLoot = weeklyStats.lootCount
    ? Math.round(weeklyStats.loot / weeklyStats.lootCount)
    : null;

  // --- NEW: Raid Balances at specific points ---
  const raidBalances = useMemo(() => {
    const events = [
      ...raids.map((r) => ({
        ts: r.ts,
        net: r.net,
        isRaid: true,
        raidId: r.id,
      })),
      ...transactions.map((t) => ({ ts: t.ts, net: t.amount, isRaid: false })),
    ];
    events.sort((a, b) => a.ts - b.ts);
    const map = new Map();
    let currentRunning = balance;
    // Traverse backwards to find the balance AFTER each event
    for (let i = events.length - 1; i >= 0; i--) {
      const ev = events[i];
      if (ev.isRaid) map.set(ev.raidId, currentRunning);
      currentRunning -= ev.net;
    }
    return map;
  }, [raids, transactions, balance]);

  // --- Daily Ledger ---
  const ledgerDays = useMemo(() => {
    const events = [
      ...raids.map((r) => ({
        kind: 'raid',
        ts: r.ts,
        net: r.net,
        label: r.map,
        sub: r.session
          ? `${r.kills} kills · Session${r.note ? ' · ' + r.note : ''}`
          : `${r.kills} kills · ${
              isExtracted(r) ? 'Extracted' : 'Died'
            } · Gear ${fmt(r.gear || 0)}${
              r.gross != null ? ` · Loot ${fmt(r.gross)}` : ''
            }`,
        id: 'r' + r.id,
      })),
      ...transactions.map((t) => ({
        kind: 'tx',
        ts: t.ts,
        net: t.amount,
        label: t.type,
        sub: t.date,
        id: 't' + t.id,
      })),
    ];
    events.sort((a, b) => a.ts - b.ts);
    const byDay = {};
    for (const e of events) {
      const key = new Date(e.ts).toDateString();
      (byDay[key] = byDay[key] || []).push(e);
    }
    const days = Object.entries(byDay).map(([key, evs]) => {
      const dayStart = new Date(evs[0].ts);
      dayStart.setHours(0, 0, 0, 0);
      const startTs = dayStart.getTime();
      const deltaFromDayOn = events
        .filter((e) => e.ts >= startTs)
        .reduce((s, e) => s + e.net, 0);
      const startBal = balance - deltaFromDayOn;
      let running = startBal;
      const rows = evs.map((e) => {
        running += e.net;
        return { ...e, running };
      });
      return {
        key,
        dateLabel: fmtDay(evs[0].ts),
        startBal,
        endBal: running,
        rows,
      };
    });
    days.sort(
      (a, b) => b.rows[b.rows.length - 1].ts - a.rows[a.rows.length - 1].ts
    );
    return days;
  }, [raids, transactions, balance]);

  // --- Group raids by day + sleep/wake detection ---
  const raidGroups = useMemo(() => {
    const groups = {};
    for (const r of raids) {
      const t = r.ts || new Date(r.date).getTime();
      const d = new Date(t);
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
        d.getDate()
      )}`;
      (groups[key] = groups[key] || []).push(r);
    }
    const arr = Object.entries(groups).map(([key, list]) => {
      const sorted = [...list].sort((a, b) => (a.ts || 0) - (b.ts || 0));
      const firstId = sorted.length ? sorted[0].id : null;
      const lastId = sorted.length ? sorted[sorted.length - 1].id : null;
      let n = 0,
        w = 0,
        l = 0;
      for (const r of sorted) {
        n += r.session ? r.raidCount || 1 : 1;
        if (!r.session) {
          if (isExtracted(r)) w++;
          else l++;
        }
      }
      const net = sorted.reduce((s, r) => s + r.net, 0);

      const nonSessionRaids = sorted.filter((r) => !r.session);
      const sleepIds = new Set();
      const wakeIds = new Set();

      for (let i = 0; i < nonSessionRaids.length - 1; i++) {
        const curr = nonSessionRaids[i];
        const next = nonSessionRaids[i + 1];
        const gapHours = (next.ts - curr.ts) / (1000 * 60 * 60);
        if (gapHours >= SLEEP_GAP_HOURS) {
          sleepIds.add(curr.id);
          wakeIds.add(next.id);
        }
      }

      return { key, sorted, firstId, lastId, n, w, l, net, sleepIds, wakeIds };
    });
    arr.sort((a, b) => (a.key < b.key ? 1 : -1));
    return arr;
  }, [raids]);

  // --- Derived TX Stats ---
  const txNet = transactions.reduce((s, t) => s + t.amount, 0);
  const visibleTx = txAll ? transactions : transactions.slice(0, 12);

  const statusLabel = () => {
    if (saveStatus === 'saving') return '💾 Saving...';
    if (saveStatus === 'saved') return '✅ Local saved';
    return '';
  };

  return (
    <div className="app">
      <h1>Delta Force — Raid Ledger</h1>
      <p className="sub">Track Zero Dam net earnings in Tekniq Alloys</p>

      <div className="save-bar">
        <span className={`save-dot ${saveStatus}`}></span>
        <span className="save-text">{statusLabel()}</span>
        {lastSaved && (
          <span className="save-time">
            Last saved: {fmtTime(lastSaved.getTime())}
          </span>
        )}
      </div>

      <div className="top-stats">
        <span className="ts-label">Avg Extracted Value · All Raids</span>
        <span className="ts-value gain">
          {avgExtractedValue != null ? fmt(avgExtractedValue) : '—'}
        </span>
        <span className="ts-note">
          {allStats.lootCount
            ? `from ${allStats.lootCount} logged loot value${
                allStats.lootCount > 1 ? 's' : ''
              }`
            : 'enter Extracted Value on raids to track'}
        </span>
      </div>

      <div className="combat-status">
        <div className="cs-header">
          <span className="cs-title">Today's Combat Status</span>
          <span className="cs-date">{todayStr()}</span>
        </div>
        <div className="cs-earnings">
          <span className="cs-earn-label">Earnings</span>
          <span
            className={`cs-earn-value ${
              todayStats.total >= 0 ? 'gain' : 'loss'
            }`}
          >
            {todayStats.total >= 0 ? '+' : ''}
            {fmt(todayStats.total)}
          </span>
        </div>
        <div className="cs-stats">
          <div className="cs-stat">
            <span className="cs-stat-value gain">{todayStats.kills}</span>
            <span className="cs-stat-label">Operator Kills</span>
          </div>
          <div className="cs-divider" />
          <div className="cs-stat">
            <span className="cs-stat-value gain">{todayExtractionRate}%</span>
            <span className="cs-stat-label">Extraction</span>
          </div>
          <div className="cs-divider" />
          <div className="cs-stat">
            <span className="cs-stat-value gain">{todayCount}</span>
            <span className="cs-stat-label">Matches</span>
          </div>
          <div className="cs-divider" />
          <div className="cs-stat">
            <span className="cs-stat-value gain">{todayKd}</span>
            <span className="cs-stat-label">K/D</span>
          </div>
        </div>
      </div>

      <div className="weekly-section">
        <div className="section-title">
          Weekly Earnings Statistics{' '}
          <span className="week-range">{weekLabel}</span>
        </div>
        <div className="weekly-banner">
          <div className="weekly-stat">
            <span className="wlabel">Weekly Gross</span>
            <span className="wvalue gain">{fmtM(weeklyStats.gross)}</span>
          </div>
          <div className="weekly-divider" />
          <div className="weekly-stat">
            <span className="wlabel">Weekly Net</span>
            <span
              className={`wvalue ${weeklyStats.total >= 0 ? 'gain' : 'loss'}`}
            >
              {fmtM(weeklyStats.total)}
            </span>
          </div>
          <div className="weekly-divider" />
          <div className="weekly-stat">
            <span className="wlabel">Gear Risked</span>
            <span className="wvalue small">{fmt(weeklyStats.gear)}</span>
          </div>
          <div className="weekly-divider" />
          <div className="weekly-stat">
            <span className="wlabel">Avg Loot / Extraction</span>
            <span className="wvalue small gain">
              {weekAvgLoot != null ? fmt(weekAvgLoot) : '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="balance-bar">
        <div>
          <span className="label">Current Balance</span>
          <span className="balance">{fmt(Math.round(balance / 1000))}K ⬡</span>
        </div>
        <div>
          <span className="label">All-Time Net</span>
          <span className={allStats.total >= 0 ? 'gain' : 'loss'}>
            {allStats.total >= 0 ? '+' : ''}
            {fmt(allStats.total)}
          </span>
        </div>
        <div className="balance-actions">
          <button className="session-btn" onClick={openSession}>
            🧮 Log Session
          </button>
          <button className="tx-btn" onClick={addTransaction}>
            💰 Log Tx
          </button>
          <button className="sync-btn" onClick={syncBalance}>
            Sync ⬡
          </button>
          <button className="ledger-btn" onClick={() => setShowLedger(true)}>
            📜 Ledger
          </button>
          <button className="backup-btn" onClick={exportBackup}>
            ⬇ Backup
          </button>
          <label className="backup-btn restore-btn">
            ⬆ Restore
            <input
              type="file"
              accept=".json,application/json"
              onChange={importBackup}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>

      <div className="input-row">
        <input
          className="net-input"
          type="text"
          inputMode="numeric"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Net P/L (e.g., 124409)"
        />
        <input
          className="loot-input"
          type="text"
          inputMode="numeric"
          value={grossInput}
          onChange={(e) => setGrossInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Extracted value (e.g., 185014)"
          disabled={!extracted}
        />
        <input
          className="gear-input"
          type="text"
          inputMode="numeric"
          value={gearValue}
          onChange={(e) => setGearValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Gear value"
        />
        <button
          className="gear-auto"
          onClick={autoFillGear}
          title="gear = Loot − Net (extracted) or −Net (died)"
        >
          ⚡
        </button>
        <input
          className="kills-input"
          type="text"
          inputMode="numeric"
          value={kills}
          onChange={(e) => setKills(e.target.value.replace(/[^0-9]/g, ''))}
          onKeyDown={handleKeyDown}
          onWheel={(e) => e.target.blur()}
          placeholder="Kills"
        />
        <label className="extract-check">
          <input
            type="checkbox"
            checked={extracted}
            onChange={(e) => setExtracted(e.target.checked)}
          />
          <span>Extracted</span>
        </label>
        <input
          className="date-input"
          type="date"
          value={raidDate}
          onChange={(e) => setRaidDate(e.target.value)}
        />
        <input
          className="time-input"
          type="time"
          value={raidTime}
          onChange={(e) => setRaidTime(e.target.value)}
        />
        <select
          value={character}
          onChange={(e) => setCharacter(e.target.value)}
        >
          <option>Nox</option>
          <option>Luna</option>
          <option>Other</option>
        </select>
        <select value={map} onChange={(e) => setMap(e.target.value)}>
          <option>Zero Dam - Easy</option>
          <option>Zero Dam - Normal</option>
          <option>Zero Dam - Hard</option>
          <option>Other</option>
        </select>
        <button className="add-btn" onClick={addRaid}>
          Add Raid
        </button>
      </div>

      <details className="hint">
        <summary>ℹ️ How the inputs work</summary>
        <p>
          <strong>Net</strong> = P/L (stats only, never balance).{' '}
          <strong>Extracted Value</strong> = total loot (drives Avg Extracted).{' '}
          <strong>Gear</strong> = what you brought in — hit <strong>⚡</strong>{' '}
          to auto-fill. <strong>🧮 Log Session</strong> = one bulk entry,
          correct stats. <strong>⬇ Backup</strong> after every session.
        </p>
      </details>

      <div className="stats-grid">
        <div className="card">
          <span className="label">Total Raids</span>
          <span className="value">{count}</span>
        </div>
        <div className="card">
          <span className="label">Profit Raids</span>
          <span className="value gain">{allStats.wins}</span>
          <span className="mini">+{fmt(allStats.profit)}</span>
        </div>
        <div className="card">
          <span className="label">Loss Raids</span>
          <span className="value loss">{allStats.losses}</span>
          <span className="mini">{fmt(allStats.loss)}</span>
        </div>
        <div className="card">
          <span className="label">Avg Net / Raid</span>
          <span className={allStats.total >= 0 ? 'value gain' : 'value loss'}>
            {count
              ? (allStats.total >= 0 ? '+' : '') +
                fmt(Math.round(allStats.total / count))
              : '0'}
          </span>
        </div>
        <div className="card">
          <span className="label">Avg Extracted Value</span>
          <span className="value gain">
            {avgExtractedValue != null ? fmt(avgExtractedValue) : '—'}
          </span>
          <span className="mini">
            {allStats.lootCount
              ? `${allStats.lootCount} logged`
              : 'no loot values yet'}
          </span>
        </div>
        <div className="card">
          <span className="label">Total Loot Extracted</span>
          <span className="value">
            {allStats.lootCount ? fmtM(allStats.loot) : '—'}
          </span>
        </div>
        <div className="card">
          <span className="label">Avg Gear / Raid</span>
          <span className="value">
            {count ? fmt(Math.round(allStats.gear / count)) : '0'}
          </span>
        </div>
        <div className="card">
          <span className="label">Total Gear Risked</span>
          <span className="value">{fmt(allStats.gear)}</span>
        </div>
        <div className="card">
          <span className="label">Extraction Rate</span>
          <span className="value">
            {count ? ((allStats.extractions / count) * 100).toFixed(1) : '0.0'}%
          </span>
        </div>
        <div className="card">
          <span className="label">Total Kills</span>
          <span className="value">{allStats.kills}</span>
        </div>
      </div>

      {transactions.length > 0 && (
        <div className="tx-section">
          <div
            className="list-head tx-head"
            onClick={() => setTxExpanded((v) => !v)}
          >
            <h2>Balance Transactions</h2>
            <span className={`tx-net ${txNet >= 0 ? 'gain' : 'loss'}`}>
              {transactions.length} entries · net {txNet >= 0 ? '+' : ''}
              {fmt(txNet)}
            </span>
            <span className="tx-caret">{txExpanded ? '▾ hide' : '▸ show'}</span>
          </div>
          {txExpanded && (
            <>
              <ul className="tx-list">
                {visibleTx.map((tx) => (
                  <li key={tx.id} className="tx-row">
                    <div>
                      <span
                        className={`tx-amount ${
                          tx.amount >= 0 ? 'gain' : 'loss'
                        }`}
                      >
                        {tx.amount >= 0 ? '+' : ''}
                        {fmt(tx.amount)}
                      </span>
                      <span className="tx-meta">
                        {tx.type} · {fmtDT(tx.ts)}
                      </span>
                    </div>
                    <button
                      className="del-btn"
                      onClick={() => removeTransaction(tx.id)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
              {!txAll && transactions.length > 12 && (
                <button className="tx-more" onClick={() => setTxAll(true)}>
                  Show all {transactions.length}
                </button>
              )}
            </>
          )}
        </div>
      )}

      <div className="list-head">
        <h2>Raid Records</h2>
        <div className="list-actions">
          {(count > 0 || transactions.length > 0) && (
            <button className="reset-btn" onClick={resetAll}>
              Reset All
            </button>
          )}
        </div>
      </div>

      <ul className="raid-list">
        {raidGroups.length === 0 && (
          <li className="empty">
            No raids logged yet. Add your first result above.
          </li>
        )}
        {raidGroups.map((g, gi) => {
          const mmdd = g.key.slice(5).replace('-', '/');
          const open = g.key in dayOpen ? dayOpen[g.key] : gi === 0;
          return (
            <li key={g.key} className="day-block">
              <div
                className="day-header"
                onClick={() => setDayOpen((p) => ({ ...p, [g.key]: !open }))}
              >
                <span className="day-caret">{open ? '▾' : '▸'}</span>
                <span className="day-date">{mmdd}</span>
                <span className="day-count">✕ {g.n}</span>
                <span className={`day-net ${g.net >= 0 ? 'gain' : 'loss'}`}>
                  {g.net >= 0 ? '+' : ''}
                  {fmtM(g.net)}
                </span>
                <span className="day-wl">
                  <span className="win-count">{g.w}W</span>
                  <span className="wl-sep"> / </span>
                  <span className="loss-count">{g.l}L</span>
                </span>
              </div>
              {open && (
                <ul className="day-raids">
                  {g.sorted.map((r) => {
                    const extr = isExtracted(r);
                    const big = extr ? r.gross ?? r.net : r.net;
                    const isFirst = r.id === g.firstId;
                    const isLast = r.id === g.lastId;
                    const isSleep = g.sleepIds.has(r.id);
                    const isWake = g.wakeIds.has(r.id);
                    const bal = raidBalances.get(r.id) || 0;

                    return (
                      <li
                        key={r.id}
                        className={`raid-row ${r.net >= 0 ? 'win' : 'lose'}${
                          isFirst ? ' first-raid' : ''
                        }`}
                      >
                        <div>
                          <span className="raid-amount">
                            {big >= 0 ? '+' : ''}
                            {fmt(big)}
                            {r.session ? (
                              <span className="loot-tag session-tag">
                                Session
                              </span>
                            ) : (
                              extr &&
                              r.gross != null && (
                                <span className="loot-tag">loot</span>
                              )
                            )}

                            {isFirst && (
                              <span className="loot-tag first-tag">
                                🚩 FIRST {fmtM(bal)}
                              </span>
                            )}
                            {isWake && (
                              <span className="loot-tag wake-tag">
                                ☀️ WOKE {fmtM(bal)}
                              </span>
                            )}
                            {isSleep && (
                              <span className="loot-tag sleep-tag">
                                🌙 SLEEP {fmtM(bal)}
                              </span>
                            )}
                            {isLast && !isSleep && (
                              <span className="loot-tag last-tag">
                                🏁 LAST {fmtM(bal)}
                              </span>
                            )}
                          </span>
                          <span className="raid-meta">
                            {r.character} · {mapShort(r.map)} · {r.kills}k ·{' '}
                            {extr ? 'EXT' : 'DIED'}
                            {r.gross != null && !r.session
                              ? ` · net ${r.net >= 0 ? '+' : ''}${fmt(r.net)}`
                              : ''}
                            {r.gear ? ` · G${fmt(r.gear)}` : ''}
                            {` · ${fmtTime(raidTs(r))}`}
                            {r.note ? ` · ${r.note}` : ''}
                          </span>
                        </div>
                        <div className="raid-actions">
                          <button
                            className="edit-btn"
                            onClick={() => editRaid(r.id)}
                          >
                            ✎
                          </button>
                          <button
                            className="del-btn"
                            onClick={() => removeRaid(r.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      {/* ===== Session Modal ===== */}
      {showSession && (
        <div className="sm-overlay" onClick={() => setShowSession(false)}>
          <div className="sm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sm-header">
              <h2>🧮 Log Session</h2>
              <button
                className="close-btn"
                onClick={() => setShowSession(false)}
              >
                ✕
              </button>
            </div>
            <div className="sm-body">
              <p className="sm-hint">
                Away from the laptop? Enter the balance you remember from before
                and after the session. Net = End − Start, logged as ONE raid
                entry.
              </p>
              <div className="sm-row">
                <div className="sm-field">
                  <label>Balance BEFORE (K)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={sStart}
                    onChange={(e) =>
                      setSStart(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="15340"
                  />
                </div>
                <div className="sm-field">
                  <label>Balance AFTER (K)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={sEnd}
                    onChange={(e) =>
                      setSEnd(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="16500"
                  />
                </div>
              </div>
              <div className="sm-row">
                <div className="sm-field">
                  <label>Date</label>
                  <input
                    type="date"
                    value={sDate}
                    onChange={(e) => setSDate(e.target.value)}
                  />
                </div>
                <div className="sm-field">
                  <label>Time (when session ended)</label>
                  <input
                    type="time"
                    value={sTime}
                    onChange={(e) => setSTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="sm-row">
                <div className="sm-field">
                  <label>Kills (optional)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={sKills}
                    onChange={(e) =>
                      setSKills(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="0"
                  />
                </div>
                <div className="sm-field">
                  <label>How many raids? (optional)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={sCount}
                    onChange={(e) =>
                      setSCount(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="e.g. 8"
                  />
                </div>
              </div>
              <div className="sm-field" style={{ marginBottom: '10px' }}>
                <label>Note (optional)</label>
                <input
                  type="text"
                  value={sNote}
                  onChange={(e) => setSNote(e.target.value)}
                  placeholder="tablet, no laptop"
                />
              </div>
              <div className="sm-preview">
                <span className="sm-preview-label">Session Net</span>
                <span
                  className={`sm-preview-value ${
                    sessionNet == null ? '' : sessionNet >= 0 ? 'gain' : 'loss'
                  }`}
                >
                  {sessionNet == null
                    ? '—'
                    : (sessionNet >= 0 ? '+' : '') + fmt(sessionNet)}
                </span>
              </div>
              <div className="sm-actions">
                <button
                  className="sm-cancel"
                  onClick={() => setShowSession(false)}
                >
                  Cancel
                </button>
                <button className="sm-save" onClick={saveSession}>
                  Save Session
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLedger && (
        <div className="ledger-overlay" onClick={() => setShowLedger(false)}>
          <div className="ledger-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ledger-header">
              <h2>📜 Daily Ledger</h2>
              <button
                className="close-btn"
                onClick={() => setShowLedger(false)}
              >
                ✕
              </button>
            </div>
            <div className="ledger-body">
              {ledgerDays.length === 0 && (
                <p className="empty">No activity yet.</p>
              )}
              {ledgerDays.map((d) => (
                <div key={d.key} className="ledger-day">
                  <div className="ledger-day-head">
                    <span className="ledger-date">{d.dateLabel}</span>
                    <span className="ledger-bal start">
                      Start: {fmt(d.startBal)}
                    </span>
                    <span className="ledger-bal end">End: {fmt(d.endBal)}</span>
                  </div>
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Event</th>
                        <th className="num">Δ Net</th>
                        <th className="num">Running</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.rows.map((e) => (
                        <tr
                          key={e.id}
                          className={e.net >= 0 ? 'gain-row' : 'loss-row'}
                        >
                          <td className="mono">{fmtTime(e.ts)}</td>
                          <td>
                            <span className={`badge ${e.kind}`}>
                              {e.kind === 'raid' ? 'RAID' : 'TX'}
                            </span>{' '}
                            {e.label}
                            <div className="ledger-sub">{e.sub}</div>
                          </td>
                          <td className="num mono">
                            {e.net >= 0 ? '+' : ''}
                            {fmt(e.net)}
                          </td>
                          <td className="num mono">{fmt(e.running)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
