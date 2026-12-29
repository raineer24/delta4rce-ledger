import { useState } from 'react';
import { OPERATORS, MAPS } from '../lib/constants';
import { fmt, fmtTime, nowDateStr, nowTimeStr, parseSignedInt, parseUnsignedInt } from '../lib/format';

export default function RaidForm({ balance, lastBalanceSet, allStats, loadoutCost, setLoadoutCost, lastOperator, addRaid,
  onOpenSession, onAddTx, onSync, onOpenLedger, onExport, onImport }) {
  const [inputValue, setInputValue] = useState('');
  const [grossInput, setGrossInput] = useState('');
  const [kills, setKills] = useState('');
  const [character, setCharacter] = useState(lastOperator || 'Nox');
  const [map, setMap] = useState('Zero Dam - Easy');
  const [extracted, setExtracted] = useState(true);
  const [raidDate, setRaidDate] = useState(nowDateStr());
  const [raidTime, setRaidTime] = useState(nowTimeStr());

  const add = () => {
    const net = parseSignedInt(inputValue);
    if (isNaN(net)) return;
    const killsNum = parseUnsignedInt(kills) || 0;
    if (killsNum > 999) {
      if (!window.confirm(`Kills looks wrong (${killsNum}). OK = reset to 0, Cancel = abort.`)) return;
      setKills('');
    }
    if (addRaid({ inputValue, grossInput, kills, character, map, extracted, raidDate, raidTime })) {
      setInputValue(''); setGrossInput(''); setKills(''); setExtracted(true);
      setRaidDate(nowDateStr()); setRaidTime(nowTimeStr());
      // keep character + map as-is so consecutive same-operator logging is fast
    }
  };
  const onKey = (e) => { if (e.key === 'Enter') add(); };

  return (<>
    <div className="balance-bar">
      <div className="balance-main"><span className="label">Current Balance</span><span className="balance">{fmt(Math.round(balance / 1000))}K ⬡</span>{lastBalanceSet && (<span style={{ display: "block", fontSize: "0.65rem", color: "#6a7a6a", marginTop: "2px", letterSpacing: "0.05em", textTransform: "uppercase" }}>as of {fmtTime(lastBalanceSet.getTime())}</span>)}</div>
      <div><span className="label">All-Time Net</span><span className={allStats.total >= 0 ? 'gain' : 'loss'}>{allStats.total >= 0 ? '+' : ''}{fmt(allStats.total)}</span></div>
      <div className="balance-actions">
        <button className="session-btn" onClick={onOpenSession}>🧮 Log Session</button>
        <button className="tx-btn" onClick={onAddTx}>💰 Log Tx</button>
        <button className="sync-btn" onClick={onSync}>Sync ⬡</button>
        <button className="ledger-btn" onClick={onOpenLedger}>📜 Ledger</button>
        <button className="backup-btn" onClick={onExport}>⬇ Backup</button>
        <label className="backup-btn restore-btn">⬆ Restore
          <input type="file" accept=".json,application/json" style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) { onImport(f); e.target.value = ''; } }} />
        </label>
      </div>
    </div>
    <div className="input-row">
      <input className="net-input" type="text" inputMode="numeric" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={onKey} placeholder="Net P/L (e.g., 124409)" />
      <input className="loot-input" type="text" inputMode="numeric" value={grossInput} onChange={(e) => setGrossInput(e.target.value)} onKeyDown={onKey} placeholder="Extracted value (e.g., 185014)" disabled={!extracted} />
      <input className="kills-input" type="text" inputMode="numeric" value={kills} onChange={(e) => setKills(e.target.value.replace(/[^0-9]/g, ''))} onKeyDown={onKey} onWheel={(e) => e.target.blur()} placeholder="Kills" />
      <label className="extract-check"><input type="checkbox" checked={extracted} onChange={(e) => setExtracted(e.target.checked)} /><span>Extracted</span></label>
      <input className="date-input" type="date" value={raidDate} onChange={(e) => setRaidDate(e.target.value)} />
      <input className="time-input" type="time" value={raidTime} onChange={(e) => setRaidTime(e.target.value)} />
      <select className="char-select" value={character} onChange={(e) => setCharacter(e.target.value)}>
        {Object.entries(OPERATORS).map(([cls, ops]) => (
          <optgroup key={cls} label={`${cls} ────────`}>
            {ops.map((o) => <option key={o.name} value={o.name}>{o.icon} {o.name}</option>)}
          </optgroup>
        ))}
        <option value="Other">➕ Other</option>
      </select>
      <select value={map} onChange={(e) => setMap(e.target.value)}>{MAPS.map((m) => <option key={m}>{m}</option>)}</select>
      <label className="loadout-ref" title="Reference loadout cost — bump this when the market shifts. New runs stamp this value.">
        <span className="loadout-label">Loadout ⬡</span>
        <input type="text" inputMode="numeric" value={loadoutCost}
          onChange={(e) => setLoadoutCost(parseUnsignedInt(e.target.value) || 0)} />
      </label>
      <button className="add-btn" onClick={add}>Add Raid</button>
    </div>
    <details className="hint"><summary>ℹ️ How the inputs work</summary>
      <p><strong>Net</strong> = your real in-game P/L (already bakes in gear loss + loot — no need to log gear per raid). <strong>Extracted Value</strong> = total loot (drives Avg Extracted). <strong>Loadout ⬡</strong> = one reference number for ROI; update it when market prices change. <strong>🧮 Log Session</strong> = bulk entry. <strong>⬇ Backup</strong> after every session.</p>
    </details>
  </>);
}
