import { fmt, fmtWeekRange } from '../lib/format';
import { calcStats } from '../lib/stats';

export default function QuarterlyModal({ raids, onClose }) {
  const weeks = [];
  const now = new Date();
  const currentWeekStart = new Date(now);
  const day = currentWeekStart.getDay();
  const diff = currentWeekStart.getDate() - day + (day === 0 ? -6 : 1);
  currentWeekStart.setDate(diff);
  currentWeekStart.setHours(0, 0, 0, 0);

  for (let i = 0; i < 12; i++) {
    const weekStart = new Date(currentWeekStart);
    weekStart.setDate(currentWeekStart.getDate() - (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekRaids = raids.filter((r) => {
      const ts = r.ts || new Date(r.date).getTime();
      return ts >= weekStart.getTime() && ts <= weekEnd.getTime() && !r.session;
    });
    const stats = calcStats(weekRaids);
    const extRate = weekRaids.length ? ((stats.extractions / weekRaids.length) * 100).toFixed(0) : '—';

    weeks.push({
      label: fmtWeekRange(weekStart),
      weekNum: `Week ${12 - i}`,
      net: stats.total,
      runs: weekRaids.length,
      extRate,
      isEmpty: weekRaids.length === 0
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content quarterly-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Quarterly Asset Calendar</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="quarterly-grid">
          {weeks.map((w, i) => (
            <div key={i} className={`quarterly-cell ${w.isEmpty ? 'empty' : w.net >= 0 ? 'gain' : 'loss'}`}>
              <div className="q-label">{w.label} · {w.weekNum}</div>
              <div className="q-net">{w.isEmpty ? '—' : fmt(w.net)}</div>
              <div className="q-sub">{w.isEmpty ? '—' : `${w.runs} runs · ${w.extRate}% ext`}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
