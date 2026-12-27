import { useState } from 'react';
import { fmt, nowDateStr, nowTimeStr } from '../lib/format';

export default function SessionModal({ balance, onClose, onSave }) {
  const [endBalance, setEndBalance] = useState('');
  const [kills, setKills] = useState(0);
  const [raids, setRaids] = useState(0);
  const [date, setDate] = useState(nowDateStr());
  const [time, setTime] = useState(nowTimeStr());
  const [note, setNote] = useState('');

  const handleSave = () => {
    const end = parseInt(endBalance.replace(/[^0-9]/g, ''), 10);
    if (isNaN(end)) return alert('Please enter a valid End Balance.');
    
    // Automatically uses your current balance as the start balance
    onSave({
      startBalance: balance, 
      endBalance: end,
      kills: parseInt(kills, 10) || 0,
      raids: parseInt(raids, 10) || 0,
      date,
      time,
      note
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ background: '#1e1e1e', padding: '2rem', borderRadius: '8px', maxWidth: '500px', width: '90%', color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>🎮 Log Session</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
        </div>

        {/* Auto-filled Current Balance Display */}
        <div style={{ background: '#2e3b2e', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          <div style={{ color: '#888', fontSize: '0.8rem', marginBottom: '0.25rem' }}>CURRENT BALANCE (Auto Start)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4caf50' }}>{fmt(balance)} ⬡</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>END BALANCE (K)</label>
            <input 
              type="text" 
              value={endBalance} 
              onChange={(e) => setEndBalance(e.target.value)} 
              placeholder="e.g., 16120"
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>RAID COUNT</label>
            <input 
              type="number" 
              value={raids} 
              onChange={(e) => setRaids(e.target.value)} 
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>TOTAL KILLS</label>
            <input 
              type="number" 
              value={kills} 
              onChange={(e) => setKills(e.target.value)} 
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>NOTE (OPTIONAL)</label>
            <input 
              type="text" 
              value={note} 
              onChange={(e) => setNote(e.target.value)} 
              placeholder="e.g., gear:434,337"
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>DATE</label>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#ccc', fontSize: '0.9rem' }}>TIME</label>
            <input 
              type="time" 
              value={time} 
              onChange={(e) => setTime(e.target.value)} 
              style={{ width: '100%', padding: '0.75rem', background: '#111', border: '1px solid #333', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '1rem', background: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
          <button onClick={handleSave} style={{ flex: 1, padding: '1rem', background: '#4caf50', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Session</button>
        </div>
      </div>
    </div>
  );
}
