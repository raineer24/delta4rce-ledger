import { useState } from 'react';
import { fmt, fmtM, fmtTime, isExtracted, mapShort, raidTs } from '../lib/format';
import { OPERATOR_LIST, MAPS } from '../lib/constants';

export default function RaidList({ raids, count, txCount, raidGroups, raidBalances, onRemove, onEdit, onReset }) {
  const [dayOpen, setDayOpen] = useState({});
  const edit = (id) => {
    const r = raids.find((x) => x.id === id); if (!r) return;
    const c = window.prompt(`EDIT RAID\n\n1: Kills (current ${r.kills})\n2: Toggle Extracted (current ${r.extracted ? 'YES' : 'NO'})\n3: Extracted Value (current ${r.gross != null ? fmt(r.gross) : 'none'})\n4: Operator (current ${r.character})\n5: Map (current ${r.map})\n\nEnter 1-5:`, '');
    if (c === '1') { const v = window.prompt('New Kills:', String(r.kills)); if (v !== null) { const n = parseInt(v, 10); if (!isNaN(n)) onEdit(id, { kills: n }); else window.alert('Invalid number.'); } }
    else if (c === '2') { onEdit(id, { extracted: !r.extracted }); window.alert(`Status: ${!r.extracted ? 'EXTRACTED' : 'DIED'}`); }
    else if (c === '3') { const v = window.prompt('Extracted Value (e.g. 185014):', r.gross != null ? String(r.gross) : ''); if (v !== null) { const n = parseInt(v.replace(/[^0-9]/g, ''), 10); if (!isNaN(n)) onEdit(id, { gross: n }); else if (v.trim() === '') onEdit(id, { gross: null }); else window.alert('Invalid number.'); } }
    else if (c === '4') { const v = window.prompt('Operator name (e.g. Luna, Hackclaw, Nox):', r.character); if (v !== null) { const m = OPERATOR_LIST.find((o) => o.name.toLowerCase() === v.trim().toLowerCase()); onEdit(id, { character: m ? m.name : (v.trim() || 'Other') }); } }
    else if (c === '5') { const v = window.prompt('Map (Easy / Normal / Hard / Other):', r.map); if (v !== null) { const key = v.trim().toLowerCase(); const match = MAPS.find((mm) => mm.toLowerCase().includes(key) && key !== 'other') || (key.includes('other') ? 'Other' : null); if (match) onEdit(id, { map: match }); else window.alert('Use Easy / Normal / Hard / Other.'); } }
  };
  return (<>
    <div className="list-head">
      <h2>Raid Records</h2>
      <div className="list-actions">{(count > 0 || txCount > 0) && <button className="reset-btn" onClick={onReset}>Reset All</button>}</div>
    </div>
    <ul className="raid-list">
      {raidGroups.length === 0 && <li className="empty">No raids logged yet. Add your first result above.</li>}
      {raidGroups.map((g, gi) => {
        const mmdd = g.key.slice(5).replace('-', '/');
        const open = g.key in dayOpen ? dayOpen[g.key] : gi === 0;
        return (
          <li key={g.key} className="day-block">
            <div className="day-header" onClick={() => setDayOpen((p) => ({ ...p, [g.key]: !open }))}>
              <span className="day-caret">{open ? '▾' : '▸'}</span>
              <span className="day-date">{mmdd}</span>
              <span className="day-count">✕ {g.n}</span>
              <span className={`day-net ${g.net >= 0 ? 'gain' : 'loss'}`}>{g.net >= 0 ? '+' : ''}{fmtM(g.net)}</span>
              <span className="day-wl"><span className="win-count">{g.w}W</span><span className="wl-sep"> / </span><span className="loss-count">{g.l}L</span></span>
            </div>
            {open && (
              <ul className="day-raids">
                {g.sorted.map((r) => {
                  const extr = isExtracted(r); const big = extr ? (r.gross ?? r.net) : r.net;
                  const isFirst = r.id === g.firstId, isLast = r.id === g.lastId;
                  const isSleep = g.sleepIds.has(r.id), isWake = g.wakeIds.has(r.id);
                  const bal = raidBalances.get(r.id) || 0;
                  return (
                    <li key={r.id} className={`raid-row ${r.net >= 0 ? 'win' : 'lose'}${isFirst ? ' first-raid' : ''}`}>
                      <div>
                        <span className="raid-amount">
                          {big >= 0 ? '+' : ''}{fmt(big)}
                          {r.session ? <span className="loot-tag session-tag">Session</span> : (extr && r.gross != null && <span className="loot-tag">loot</span>)}
                          {isFirst && <span className="loot-tag first-tag">🚩 FIRST {fmtM(bal)}</span>}
                          {isWake && <span className="loot-tag wake-tag">☀️ WOKE {fmtM(bal)}</span>}
                          {isSleep && <span className="loot-tag sleep-tag">🌙 SLEEP {fmtM(bal)}</span>}
                          {isLast && !isSleep && <span className="loot-tag last-tag">🏁 LAST {fmtM(bal)}</span>}
                        </span>
                        <span className="raid-meta">
                          {r.character} · {mapShort(r.map)} · {r.kills}k · {extr ? 'EXT' : 'DIED'}
                          {r.gross != null && !r.session ? ` · net ${r.net >= 0 ? '+' : ''}${fmt(r.net)}` : ''}
                          {r.gear ? ` · L${fmt(r.gear)}` : ''} · {fmtTime(raidTs(r))}{r.note ? ` · ${r.note}` : ''}
                        </span>
                      </div>
                      <div className="raid-actions">
                        <button className="edit-btn" onClick={() => edit(r.id)}>✎</button>
                        <button className="del-btn" onClick={() => onRemove(r.id)}>✕</button>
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
  </>);
}
