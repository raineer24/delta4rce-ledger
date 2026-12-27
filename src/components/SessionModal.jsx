import { useState } from 'react';
import { fmt, nowDateStr, nowTimeStr, parseUnsignedInt } from '../lib/format';

export default function SessionModal({ balance, onClose, onSave }) {
  const [sStart, setSStart] = useState('');
  const [sEnd, setSEnd] = useState('');
  const [sKills, setSKills] = useState('');
  const [sCount, setSCount] = useState('');
  const [sDate, setSDate] = useState(nowDateStr());
  const [sTime, setSTime] = useState(nowTimeStr());
  const [sNote, setSNote] = useState('');

  const currentBalK = Math.round(balance / 1000);

  const save = () => {
    const a = parseUnsignedInt(sStart), b = parseUnsignedInt(sEnd);
    if (isNaN(a) || isNaN(b)) {
      window.alert('Start and End balance required (in K, e.g., 15340)');
      return;
    }
    if (b < a) {
      if (!window.confirm(`End balance (${b}K) is less than start (${a}K). This means a net loss. Continue?`)) return;
    }
    if (onSave({ sStart, sEnd, sKills, sCount, sDate, sTime, sNote })) {
      onClose();
    }
  };

  const netPreview = () => {
    const a = parseUnsignedInt(sStart), b = parseUnsignedInt(sEnd);
    if (isNaN(a) || isNaN(b)) return null;
    const net = (b - a) * 1000;
    return net;
  };

  const net = netPreview();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content session-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🧮 Log Session</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="session-info">
          <div className="session-info-item">
            <span className="si-label">Current Balance</span>
            <span className="si-value">{fmt(currentBalK)}K ⬡</span>
          </div>
          {net !== null && (
            <div className="session-info-item">
              <span className="si-label">Net P/L</span>
              <span className={`si-value ${net >= 0 ? 'gain' : 'loss'}`}>
                {net >= 0 ? '+' : ''}{fmt(net)}
              </span>
            </div>
          )}
        </div>
        <div className="session-form">
          <div className="form-row">
            <label>
              <span className="form-label">Start Balance (K)</span>
              <input type="text" inputMode="numeric" value={sStart} onChange={(e) => setSStart(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g., 15340" />
            </label>
            <label>
              <span className="form-label">End Balance (K)</span>
              <input type="text" inputMode="numeric" value={sEnd} onChange={(e) => setSEnd(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g., 16120" />
            </label>
          </div>
          <div className="form-row">
            <label>
              <span className="form-label">Total Kills</span>
              <input type="text" inputMode="numeric" value={sKills} onChange={(e) => setSKills(e.target.value.replace(/[^0-9]/g, ''))} placeholder="0" />
            </label>
            <label>
              <span className="form-label">Raid Count</span>
              <input type="text" inputMode="numeric" value={sCount} onChange={(e) => setSCount(e.target.value.replace(/[^0-9]/g, ''))} placeholder="0" />
            </label>
          </div>
          <div className="form-row">
            <label>
              <span className="form-label">Date</span>
              <input type="date" value={sDate} onChange={(e) => setSDate(e.target.value)} />
            </label>
            <label>
              <span className="form-label">Time</span>
              <input type="time" value={sTime} onChange={(e) => setSTime(e.target.value)} />
            </label>
          </div>
          <label className="form-label-full">
            <span className="form-label">Note (optional)</span>
            <input type="text" value={sNote} onChange={(e) => setSNote(e.target.value)} placeholder="e.g., gear:434,337" />
          </label>
        </div>
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={save}>Save Session</button>
        </div>
      </div>
    </div>
  );
}
