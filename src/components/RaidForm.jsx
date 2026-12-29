import { useState } from 'react';
import { OPERATORS, MAPS } from '../lib/constants';
import { fmt, fmtTime, nowDateStr, nowTimeStr, parseSignedInt, parseUnsignedInt } from '../lib/format';

export default function RaidForm({ balance, lastBalanceSet, allStats, lastOperator, addRaid,
  onOpenSession, onSync, onOpenLedger, onExport, onImport }) {
  const [inputValue, setInputValue] = useState('');
  const [grossInput, setGrossInput] = useState('');
  const [kills, setKills] = useState('');
  const [character, setCharacter] = useState(lastOperator || 'Nox');
  const [map, setMap] = useState('Zero Dam - Easy');
  const [extracted, setExtracted] = useState(true);
  const [raidDate, setRaidDate] = useState(nowDateStr());
  const [raidTime, setRaidTime] = useState(nowTimeStr());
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
    setPendingRaid({ inputValue, grossInput, kills, character, map, extracted, raidDate, raidTime });
    setShowConfirm(true);
  };

  const confirmAdd = () => {
    if (pendingRaid && addRaid(pendingRaid)) {
      setInputValue(''); setGrossInput(''); setKills(''); setExtracted(true);
      setRaidDate(nowDateStr()); setRaidTime(nowTimeStr());
    }
    setShowConfirm(false);
    setPendingRaid(null);
  };

  const onKey = (e) => { if (e.key === 'Enter') add(); };

  return (<>
    <div className="balance-bar">
      <div><span className="label">Current Balance</span><span className="balance">{fmt(Math.round(balance / 1000))}K ⬡</span>{lastBalanceSet && (<span style={{ display: 'block', fontSize: '0.65rem', color: '#6a7a6a', marginTop: '2px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>as of {fmtTime(lastBalanceSet.getTime())}</span>)}</div>
      <div><span className="label">All-Time Net</span><span className={allStats.total >= 0 ? 'gain' : 'loss'}>{allStats.total >= 0 ? '+' : ''}{fmt(allStats.total)}</span></div>
      <div className="balance-actions">
        <button className="session-btn" onClick={onOpenSession}>🧮 Log Session</button>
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
      <button type="button" className={`extract-toggle ${extracted ? 'ext' : 'died'}`} onClick={() => setExtracted(!extracted)} style={{ padding: '8px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', background: extracted ? '#4CAF50' : '#f44336', color: '#fff' }}>
        {extracted ? '✓ EXTRACTED' : '✗ DIED'}
      </button>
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
      <button className="add-btn" onClick={add}>Add Raid</button>
    </div>
    <details className="hint"><summary>ℹ️ How the inputs work</summary>
      <p><strong>Net</strong> = your real in-game P/L (already bakes in gear loss + loot — no need to log gear per raid). <strong>Extracted Value</strong> = total loot (drives Avg Extracted). <strong>🧮 Log Session</strong> = bulk entry. <strong>⬇ Backup</strong> after every session.</p>
    </details>

    {showConfirm && pendingRaid && (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
        <div style={{ background: '#1a1a1a', padding: '24px', borderRadius: '8px', maxWidth: '400px', width: '90%', border: '1px solid #333', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
          <h3 style={{ marginTop: 0, color: '#fff', marginBottom: '16px' }}>Confirm Raid</h3>
          <div style={{ color: '#ccc', marginBottom: '20px', lineHeight: '1.6' }}>
            <p style={{ margin: '4px 0' }}><strong>Net:</strong> <span style={{ color: parseSignedInt(pendingRaid.inputValue) >= 0 ? '#4CAF50' : '#f44336' }}>{parseSignedInt(pendingRaid.inputValue) >= 0 ? '+' : ''}{fmt(parseSignedInt(pendingRaid.inputValue))}</span></p>
            <p style={{ margin: '4px 0' }}><strong>Status:</strong> {pendingRaid.extracted ? '✓ EXTRACTED' : '✗ DIED'}</p>
            <p style={{ margin: '4px 0' }}><strong>Operator:</strong> {pendingRaid.character}</p>
            <p style={{ margin: '4px 0' }}><strong>Map:</strong> {pendingRaid.map}</p>
            <p style={{ margin: '4px 0' }}><strong>Kills:</strong> {parseUnsignedInt(pendingRaid.kills) || 0}</p>
            {pendingRaid.extracted && pendingRaid.grossInput && <p style={{ margin: '4px 0' }}><strong>Loot:</strong> {fmt(parseUnsignedInt(pendingRaid.grossInput) || 0)}</p>}
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setShowConfirm(false)} style={{ padding: '8px 16px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
            <button onClick={confirmAdd} style={{ padding: '8px 16px', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Confirm</button>
          </div>
        </div>
      </div>
    )}
  </>);
}
