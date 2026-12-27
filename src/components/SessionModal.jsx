import { useState } from 'react';
import { fmt, nowDateStr, nowTimeStr, parseUnsignedInt } from '../lib/format';

export default function SessionModal({ balance, onClose, onSave }) {
  const k = String(Math.round(balance / 1000));
  const [sStart, setSStart] = useState(k);
  const [sEnd, setSEnd] = useState(k);
  const [sDate, setSDate] = useState(nowDateStr());
  const [sTime, setSTime] = useState(nowTimeStr());
  const [sKills, setSKills] = useState('');
  const [sCount, setSCount] = useState('');
  const [sNote, setSNote] = useState('');
  const a = parseUnsignedInt(sStart), b = parseUnsignedInt(sEnd);
  const sessionNet = isNaN(a) || isNaN(b) ? null : (b - a) * 1000;
  const save = () => {
    if (isNaN(a) || isNaN(b)) { window.alert('Enter both balances in K (e.g., 15340).'); return; }
    if (onSave({ sStart, sEnd, sDate, sTime, sKills, sCount, sNote })) onClose();
  };
  return (
    <div className="sm-overlay" onClick={onClose}>
      <div className="sm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sm-header"><h2>🧮 Log Session</h2><button className="close-btn" onClick={onClose}>✕</button></div>
        <div className="sm-body">
          <p className="sm-hint">Away from the laptop? Enter the balance you remember from before and after the session. Net = End − Start, logged as ONE raid entry.</p>
          <div className="sm-row">
            <div className="sm-field"><label>Balance BEFORE (K)</label><input type="text" inputMode="numeric" value={sStart} onChange={(e) => setSStart(e.target.value.replace(/[^0-9]/g, ''))} placeholder="15340" /></div>
            <div className="sm-field"><label>Balance AFTER (K)</label><input type="text" inputMode="numeric" value={sEnd} onChange={(e) => setSEnd(e.target.value.replace(/[^0-9]/g, ''))} placeholder="16500" /></div>
          </div>
          <div className="sm-row">
            <div className="sm-field"><label>Date</label><input type="date" value={sDate} onChange={(e) => setSDate(e.target.value)} /></div>
            <div className="sm-field"><label>Time (when session ended)</label><input type="time" value={sTime} onChange={(e) => setSTime(e.target.value)} /></div>
          </div>
          <div className="sm-row">
            <div className="sm-field"><label>Kills (optional)</label><input type="text" inputMode="numeric" value={sKills} onChange={(e) => setSKills(e.target.value.replace(/[^0-9]/g, ''))} placeholder="0" /></div>
            <div className="sm-field"><label>How many raids? (optional)</label><input type="text" inputMode="numeric" value={sCount} onChange={(e) => setSCount(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 8" /></div>
          </div>
          <div className="sm-field" style={{ marginBottom: '10px' }}><label>Note (optional)</label><input type="text" value={sNote} onChange={(e) => setSNote(e.target.value)} placeholder="tablet, no laptop" /></div>
          <div className="sm-preview"><span className="sm-preview-label">Session Net</span><span className={`sm-preview-value ${sessionNet == null ? '' : sessionNet >= 0 ? 'gain' : 'loss'}`}>{sessionNet == null ? '—' : (sessionNet >= 0 ? '+' : '') + fmt(sessionNet)}</span></div>
          <div className="sm-actions"><button className="sm-cancel" onClick={onClose}>Cancel</button><button className="sm-save" onClick={save}>Save Session</button></div>
        </div>
      </div>
    </div>
  );
}