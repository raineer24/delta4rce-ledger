import { useState } from 'react';
import { formatNumber, formatTime } from '../lib/format';

export default function RaidList({ raids, count, txCount, raidGroups, raidBalances, onRemove, onEdit, onReset }) {
  const [expandedDates, setExpandedDates] = useState({});

  const toggleDate = (date) => {
    setExpandedDates(prev => ({ ...prev, [date]: !prev[date] }));
  };

  if (raids.length === 0) return null;

  return (
    <div className="raid-records" style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>RAID RECORDS</h2>
        <button onClick={onReset} style={{ background: '#333', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Reset All</button>
      </div>

      {raidGroups.map(date => {
        const dayRaids = raids.filter(r => new Date(r.ts).toLocaleDateString() === date);
        const dayNet = dayRaids.reduce((sum, r) => sum + (r.net || 0), 0);
        const dayExt = dayRaids.filter(r => r.extracted).length;
        const dayWins = dayExt;
        const dayLosses = dayRaids.length - dayExt;
        const isExpanded = expandedDates[date] !== false; // Default expanded

        return (
          <div key={date} style={{ marginBottom: '1.5rem' }}>
            {/* Date Header */}
            <div 
              onClick={() => toggleDate(date)} 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '0.5rem 0', borderBottom: '1px solid #333' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#888' }}>{isExpanded ? '▼' : '▶'}</span>
                <span style={{ color: '#4caf50', fontWeight: 'bold' }}>{date}</span>
                <span style={{ color: '#888' }}>× {dayRaids.length}</span>
                <span style={{ color: dayNet >= 0 ? '#4caf50' : '#f44336', fontWeight: 'bold', fontSize: '1.2rem' }}>
                  {dayNet >= 0 ? '+' : ''}{formatNumber(dayNet)}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#4caf50', fontWeight: 'bold' }}>{dayWins}W</div>
                <div style={{ color: '#888' }}>/</div>
                <div style={{ color: '#f44336', fontWeight: 'bold' }}>{dayLosses}L</div>
              </div>
            </div>

            {/* Raid Rows */}
            {isExpanded && dayRaids.map((raid, idx) => {
              const isProfit = raid.net >= 0;
              const time = formatTime(raid.ts);
              
              return (
                <div key={raid.id || idx} style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                  padding: '0.75rem 0', borderBottom: '1px solid #222',
                  borderLeft: `3px solid ${isProfit ? '#4caf50' : '#f44336'}`,
                  paddingLeft: '0.5rem', marginBottom: '0.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                    {/* PRIMARY: Net P/L (Large & Colored) */}
                    <div style={{ 
                      color: isProfit ? '#4caf50' : '#f44336', 
                      fontSize: '1.4rem', 
                      fontWeight: 'bold',
                      minWidth: '120px'
                    }}>
                      {isProfit ? '+' : ''}{formatNumber(raid.net)}
                    </div>

                    {/* Badges */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {raid.loot > 0 && raid.net < raid.loot && (
                        <span style={{ background: '#333', color: '#ff9800', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', border: '1px solid #ff9800' }}>LOOT</span>
                      )}
                      {raid.note && raid.note.toLowerCase().includes('sleep') && (
                        <span style={{ background: '#1a237e', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>🌙 SLEEP</span>
                      )}
                      {raid.note && raid.note.toLowerCase().includes('first') && (
                        <span style={{ background: '#3e2723', color: '#ffcc80', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>🚩 FIRST</span>
                      )}
                    </div>

                    {/* SECONDARY: Details (Operator, Mode, Kills, Status, Loot) */}
                    <div style={{ color: '#888', fontSize: '0.9rem' }}>
                      {raid.operator || 'Unknown'} · {raid.mode || 'Normal'} · {raid.kills || 0}k · {raid.extracted ? 'EXT' : 'DIED'}
                      {raid.loot > 0 && <span> · Loot {formatNumber(raid.loot)}</span>}
                      <span style={{ marginLeft: '0.5rem', color: '#666' }}>· {time}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => onEdit(raid)} style={{ background: '#2196f3', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>✎</button>
                    <button onClick={() => onRemove(raid.id)} style={{ background: '#f44336', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
