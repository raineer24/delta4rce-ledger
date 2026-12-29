import { isExtracted, fmt, fmtDay, pad } from './format';

export const calcStats = (list) =>
  list.reduce((acc, r) => {
    acc.total += r.net;
    if (r.net >= 0) acc.profit += r.net; else acc.loss += r.net;
    if (r.session) return acc;
    acc.kills += r.kills; acc.gear += r.gear || 0; acc.gross += r.net > 0 ? r.net : 0;
    if (isExtracted(r)) { acc.extractions += 1; if (r.gross != null) { acc.loot += r.gross; acc.lootCount += 1; } }
    if (r.net >= 0) acc.wins += 1; else acc.losses += 1;
    return acc;
  }, { total: 0, gross: 0, profit: 0, loss: 0, wins: 0, losses: 0, kills: 0, extractions: 0, gear: 0, loot: 0, lootCount: 0 });

export const computeRaidBalances = (raids, transactions = [], balance) => {
  const events = [
    ...raids.map((r) => ({ ts: r.ts, net: r.net, isRaid: true, raidId: r.id })),
    ...transactions.map((t) => ({ ts: t.ts, net: t.amount, isRaid: false })),
  ];
  events.sort((a, b) => a.ts - b.ts);
  const wakeIdsGlobal = new Set();
  for (let i = 1; i < events.length; i++) {
    const gap = (events[i].ts - events[i - 1].ts) / (1000 * 60 * 60);
    if (gap >= 24) wakeIdsGlobal.add(events[i].id);
  }
  const map = new Map(); let cur = balance;
  for (let i = events.length - 1; i >= 0; i--) { const ev = events[i]; if (ev.isRaid) map.set(ev.raidId, cur); cur -= ev.net; }
  return map;
};

export const buildLedgerDays = (raids, transactions = [], balance) => {
  const events = [
    ...raids.map((r) => ({ kind: 'raid', ts: r.ts, net: r.net, label: r.map,
      sub: r.session ? `${r.kills} kills · Session${r.note ? ' · ' + r.note : ''}`
        : `${r.kills} kills · ${isExtracted(r) ? 'Extracted' : 'Died'} · Gear ${fmt(r.gear || 0)}${r.gross != null ? ` · Loot ${fmt(r.gross)}` : ''}`,
      id: 'r' + r.id })),
    ...transactions.map((t) => ({ kind: 'tx', ts: t.ts, net: t.amount, label: t.type, sub: t.date, id: 't' + t.id })),
  ];
  events.sort((a, b) => a.ts - b.ts);
  const byDay = {};
  for (const e of events) { const key = new Date(e.ts).toDateString(); (byDay[key] = byDay[key] || []).push(e); }
  const days = Object.entries(byDay).map(([key, evs]) => {
    const dayStart = new Date(evs[0].ts); dayStart.setHours(0, 0, 0, 0);
    const deltaFromDayOn = events.filter((e) => e.ts >= dayStart.getTime()).reduce((s, e) => s + e.net, 0);
    let running = balance - deltaFromDayOn;
    const rows = evs.map((e, idx) => { running += e.net; return { ...e, running, isFirst: idx === 0, isLast: idx === evs.length - 1, isWake: wakeIdsGlobal.has(e.id) }; });
    return { key, dateLabel: fmtDay(evs[0].ts), startBal: balance - deltaFromDayOn, endBal: running, rows };
  });
  days.sort((a, b) => b.rows[b.rows.length - 1].ts - a.rows[a.rows.length - 1].ts);
  return days;
};

export const buildRaidGroups = (raids, sleepGapHours) => {
  const groups = {};
  for (const r of raids) {
    const d = new Date(r.ts || new Date(r.date).getTime());
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    (groups[key] = groups[key] || []).push(r);
  }
  const arr = Object.entries(groups).map(([key, list]) => {
    const sorted = [...list].sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const firstId = sorted.length ? sorted[0].id : null;
    const lastId = sorted.length ? sorted[sorted.length - 1].id : null;
    let n = 0, w = 0, l = 0;
    for (const r of sorted) { n += r.session ? r.raidCount || 1 : 1; if (!r.session) { if (isExtracted(r)) w++; else l++; } }
    const net = sorted.reduce((s, r) => s + r.net, 0);
    const nonSession = sorted.filter((r) => !r.session);
    const sleepIds = new Set(); const wakeIds = new Set();
    for (let i = 0; i < nonSession.length - 1; i++) {
      const gap = (nonSession[i + 1].ts - nonSession[i].ts) / (1000 * 60 * 60);
      if (gap >= sleepGapHours) { sleepIds.add(nonSession[i].id); wakeIds.add(nonSession[i + 1].id); }
    }
    return { key, sorted, firstId, lastId, n, w, l, net, sleepIds, wakeIds };
  });
  arr.sort((a, b) => (a.key < b.key ? 1 : -1));
  return arr;
};

export const buildOperatorStats = (raids) => {
  const groups = {};
  for (const r of raids) {
    if (r.session) continue;
    const key = r.character || 'Unknown';
    (groups[key] = groups[key] || []).push(r);
  }
  const opsList = Object.entries(groups).map(([name, list]) => {
    const s = calcStats(list);
    const count = list.length;
    const deaths = count - s.extractions;
    const best = list.reduce((b, r) => (r.gross != null && (b === null || r.gross > b.gross) ? r : b), null);
    const ops = {
      name, count,
      extracted: s.extractions, deaths,
      extrRate: count ? (s.extractions / count) * 100 : 0,
      kills: s.kills,
      avgKills: count ? s.kills / count : 0,
      loot: s.loot,
      avgLoot: s.lootCount ? s.loot / s.lootCount : null,
      net: s.total,
      avgNet: count ? s.total / count : 0,
      bestLoot: best ? best.gross : null,
      bestDate: best ? best.date : null,
    }; return ops;
  }); opsList.sort((a, b) => b.avgNet - a.avgNet); opsList.forEach((op, i) => op.rank = i + 1); return opsList;
};

export const buildInsights = (raids, balance, goal = 5000000) => {
  const real = raids.filter((r) => !r.session);
  const count = real.length;
  const ext = real.filter(isExtracted).length;
  const extRate = count ? (ext / count) * 100 : 0;
  const net = real.reduce((s, r) => s + r.net, 0);
  const avgNet = count ? net / count : 0;
  const kills = real.reduce((s, r) => s + (r.kills || 0), 0);
  const deaths = count - ext;
  const kd = deaths ? kills / deaths : kills;
  const hourDeaths = {}, hourRuns = {};
  for (const r of real) {
    const h = new Date(r.ts).getHours();
    hourRuns[h] = (hourRuns[h] || 0) + 1;
    if (!isExtracted(r)) hourDeaths[h] = (hourDeaths[h] || 0) + 1;
  }
  const lateDeaths = real.filter((r) => !isExtracted(r) && new Date(r.ts).getHours() >= 22).length;
  const modes = {};
  for (const r of real) {
    const m = r.map || 'Other';
    (modes[m] = modes[m] || { n: 0, e: 0, net: 0 });
    modes[m].n++; if (isExtracted(r)) modes[m].e++; modes[m].net += r.net;
  }
  let best = null;
  for (const r of real) { if (!best || r.net > best.net) best = r; }
  const activeDays = new Set(real.map(r => new Date(r.ts).toDateString())).size;
  const dailyPace = activeDays > 0 ? (count / activeDays).toFixed(1) : '—';
  return { count, ext, extRate, net, avgNet, kills, deaths, kd, hourDeaths, hourRuns, lateDeaths, modes, best, dailyPace };
};
