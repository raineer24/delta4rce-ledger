import { useState } from 'react';
import { OPERATOR_META } from '../lib/constants';
import { fmt } from '../lib/format';

const COLS = [
  { key: 'name',     label: 'Operator',      fmt: (r) => '' },
  { key: 'count',    label: 'Raids',         fmt: (r) => r.count },
  { key: 'extrRate', label: 'Ext %',         fmt: (r) => r.extrRate.toFixed(1) + '%' },
  { key: 'kills',    label: 'Kills',         fmt: (r) => r.kills },
  { key: 'avgKills', label: 'K/Raid',        fmt: (r) => r.avgKills.toFixed(2) },
  { key: 'avgLoot',  label: 'Avg Extracted', fmt: (r) => (r.avgLoot == null ? '—' : fmt(Math.round(r.avgLoot))) },
  { key: 'loot',     label: 'Total Loot',    fmt: (r) => fmt(r.loot) },
  { key: 'avgNet',   label: 'Avg Net',       fmt: (r) => (r.avgNet >= 0 ? '+' : '') + fmt(Math.round(r.avgNet)) },
  { key: 'bestLoot', label: 'Best Run',      fmt: (r) => (r.bestLoot == null ? '—' : fmt(r.bestLoot)) },
];

const BEST = [
  { key: 'avgLoot',  icon: '💎', title: 'Best Value' },
  { key: 'avgKills', icon: '☠️', title: 'Best Killer' },
  { key: 'extrRate', icon: '🛡', title: 'Safest' },
  { key: 'avgNet',   icon: '⬡',  title: 'Best Net' },
];

export default function OperatorStats({ stats }) {
  const [sortKey, setSortKey] = useState('avgLoot');
  const [asc, setAsc] = useState(false);
  if (!stats.length) return null;

  const sorted = [...stats].sort((a, b) => {
    const av = a[sortKey] ?? -1, bv = b[sortKey] ?? -1;
    if (typeof av === 'string') return asc ? av.localeCompare(bv) : bv.localeCompare(av);
    return asc ? av - bv : bv - av;
  });

  const winners = {};
  for (const m of BEST) {
    const pool = stats.filter((r) => r.count >= 2 && r[m.key] != null);
    if (pool.length >= 2) {
      const top = pool.reduce((a, b) => (b[m.key] > a[m.key] ? b : a));
      winners[m.key] = top.name;
    }
  }

  const clickCol = (key) => {
    if (key === sortKey) setAsc(!asc);
    else { setSortKey(key); setAsc(false); }
  };

  return (
    <div className="op-stats">
      <h2>🥊 Operator Comparison</h2>
      <div className="op-verdict">
        {BEST.filter((m) => winners[m.key]).map((m) => (
          <span key={m.key} className="op-chip">
            {m.icon} {m.title}: <strong>{OPERATOR_META[winners[m.key]]?.icon} {winners[m.key]}</strong>
          </span>
        ))}
      </div>
      <table className="op-table">
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.key} onClick={() => clickCol(c.key)}
                  className={sortKey === c.key ? 'sorted' : ''}>
                {c.label}{sortKey === c.key ? (asc ? ' ↑' : ' ↓') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const meta = OPERATOR_META[r.name];
            return (
              <tr key={(r.rank === 1 ? '🥇 ' : r.rank === 2 ? '🥈 ' : r.rank === 3 ? '🥉 ' : '')}{r.name}>
                <td className="op-name">
                  <span className="op-icon">{meta?.icon || '❓'}</span>
                  <div>
                    <strong>{(r.rank === 1 ? '🥇 ' : r.rank === 2 ? '🥈 ' : r.rank === 3 ? '🥉 ' : '')}{r.name}</strong>
                    <small className="op-cls">{meta ? `${meta.cls} · ${meta.ability}` : 'Custom'}</small>
                  </div>
                </td>
                {COLS.slice(1).map((c) => (
                  <td key={c.key} className={
                    winners[c.key] === r.name ? 'is-best' :
                    c.key === 'avgNet' ? (r.avgNet >= 0 ? 'gain' : 'loss') : ''
                  }>
                    {c.fmt(r)}{winners[c.key] === r.name ? ' 🏆' : ''}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="op-note">🏆 = best per metric among operators with ≥2 logged raids. Click headers to sort. Bulk sessions excluded.</p>
    </div>
  );
}
