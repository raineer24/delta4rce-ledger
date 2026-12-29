import { fmt, fmtTime } from '../lib/format';

export default function LedgerModal({ ledgerDays, onClose }) {
  return (
    <div className="ledger-overlay" onClick={onClose}>
      <div className="ledger-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ledger-header"><h2>📜 Daily Ledger</h2><button className="close-btn" onClick={onClose}>✕</button></div>
        <div className="ledger-body">
          {ledgerDays.length === 0 && <p className="empty">No activity yet.</p>}
          {ledgerDays.map((d) => (
            <div key={d.key} className="ledger-day">
              <div className="ledger-day-head">
                <span className="ledger-date">{d.dateLabel}</span>
                <span className="ledger-bal start">Start: {fmt(d.startBal)}</span>
                <span className="ledger-bal end">End: {fmt(d.endBal)}</span>
              </div>
              <table className="ledger-table">
                <thead><tr><th>Time</th><th>Event</th><th className="num">Δ Net</th><th className="num">Running</th></tr></thead>
                <tbody>
                  {d.rows.map((e) => (
                    <tr key={e.id} className={e.net >= 0 ? 'gain-row' : 'loss-row'}>
                      <td className="mono">{fmtTime(e.ts)}</td>
                      <td><span className={`badge ${e.kind}`}>{e.kind === 'raid' ? 'RAID' : 'TX'}</span> {e.isFirst && <span style={{background:'#4a90e2',color:'#fff',fontSize:'0.65rem',padding:'2px 6px',borderRadius:'4px',marginRight:'6px'}}>FIRST</span>}{e.isWake && <span style={{background:'#f5a623',color:'#fff',fontSize:'0.65rem',padding:'2px 6px',borderRadius:'4px',marginRight:'6px'}}>WOKE</span>}{e.isLast && <span style={{background:'#6a7a6a',color:'#fff',fontSize:'0.65rem',padding:'2px 6px',borderRadius:'4px',marginRight:'6px'}}>LAST</span>}  {e.label}<div className="ledger-sub">{e.sub}</div></td>
                      <td className="num mono">{e.net >= 0 ? '+' : ''}{fmt(e.net)}</td>
                      <td className="num mono">{fmt(e.running)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}