import { useState } from 'react';
import { OPERATORS, MAPS } from '../lib/constants';
import { fmt, fmtTime, nowDateStr, nowTimeStr, parseSignedInt, parseUnsignedInt } from '../lib/format';

export default function RaidForm({ balance, lastBalanceSet, allStats, loadoutCost, setLoadoutCost, lastOperator, addRaid,
  onSync, onOpenLedger, onExport, onImport }) {
  const [inputValue, setInputValue] = useState('');
  const [grossInput, setGrossInput] = useState('');
  const [kills, setKills] = useState('');
  const [character, setCharacter] = useState(lastOperator || 'Nox');
  const [map, setMap] = useState('Zero Dam - Easy');
  const [extracted, setExtracted] = useState(true);
  const [raidDate, setRaidDate] = useState(nowDateStr());
  const [raidTime, setRaidTime] = useState(nowTimeStr());

  // ✅ NEW: Confirmation modal state
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingRaid, setPendingRaid] = useState(null);

  const add = () => {
    const net = parseSignedInt(inputValue);
    if (isNaN(net)) return;
    const killsNum = parseUnsignedInt(kills) || 0;
    if (killsNum > 999) {
      if (!window.confirm(`Kills looks wrong (${killsNum}). OK = reset to 0, Cancel = abort.`)) return;
      setKills('');
    }
    
    // ✅ NEW: Set pending raid and show modal instead of adding immediately
    setPendingRaid({ inputValue, grossInput, kills, character, map, extracted, raidDate, raidTime });
    setShowConfirm(true);
  };

  // ✅ NEW: Confirm and actually add the raid
  const confirmAdd = () => {
    if (!pendingRaid) return;
    if (addRaid(pendingRaid)) {
      setInputValue(''); setGrossInput(''); setKills(''); setExtracted(true);
      setRaidDate(nowDateStr()); setRaidTime(nowTimeStr());
    }
    setShowConfirm(false);
    setPendingRaid(null);
  };

  // ✅ NEW: Cancel the modal
  const cancelAdd = () => {
    setShowConfirm(false);
    setPendingRaid(null);
  };

  const onKey = (e) => { if (e.key === 'Enter') add(); };

  return (<>
    <div className="balance-bar">
      <div className="balance-main"><span className="label">Current Balance</span><span className="balance">{fmt(Math.round(balance / 1000))}K ⬡</span>{lastBalanceSet && (<span style={{ display: "block", fontSize: "0.65rem", color: "#6a7a6a", marginTop: "2px", letterSpacing: "0.05em", textTransform: "uppercase" }}>as of {fmtTime(lastBalanceSet.getTime())}</span>)}</div>
      <div><span className="label">All-Time Net</span><span className={allStats.total >= 0 ? 'gain' : 'loss'}>{allStats.total >= 0 ? '+' : ''}{fmt(allStats.total)}</span></div>
      <div className="balance-actions">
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

    {/* ✅ NEW: Confirmation Modal UI */}
    {showConfirm && pendingRaid && (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9999, backdropFilter: 'blur(2px)'
      }} onClick={cancelAdd}>
        <div style={{
          backgroundColor: '#1e1e1e', color: '#e0e0e0', padding: '24px', borderRadius: '8px',
          minWidth: '320px', maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.6)', border: '1px solid #333'
        }} onClick={(e) => e.stopPropagation()}>
          <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#fff', fontSize: '1.1rem' }}>Confirm Raid Entry</h3>
          <div style={{ marginBottom: '20px', lineHeight: '1.6', fontSize: '0.95rem' }}>
            <p style={{ margin: '4px 0' }}><strong>Operator:</strong> {pendingRaid.character}</p>
            <p style={{ margin: '4px 0' }}><strong>Map:</strong> {pendingRaid.map}</p>
            <p style={{ margin: '4px 0' }}><strong>Net P/L:</strong> <span style={{ color: parseSignedInt(pendingRaid.inputValue) >= 0 ? '#4ade80' : '#f87171', fontWeight: 'bold' }}>{fmt(parseSignedInt(pendingRaid.inputValue))}</span></p>
            <p style={{ margin: '4px 0' }}><strong>Kills:</strong> {pendingRaid.kills || 0}</p>
            <p style={{ margin: '4px 0' }}><strong>Extracted:</strong> {pendingRaid.extracted ? 'Yes' : 'No'}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button 
              onClick={cancelAdd}
              style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #555', backgroundColor: 'transparent', color: '#ccc', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              Cancel
            </button>
            <button 
              onClick={confirmAdd}
              style={{ padding: '8px 16px', borderRadius: '4px', border: 'none', backgroundColor: '#22c55e', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              Confirm Add
            </button>
          </div>
        </div>
      </div>
    )}
  </>);
}