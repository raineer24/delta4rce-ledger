import { fmt, fmtM, fmtTime } from '../lib/format';

export default function StatsHeader({ saveStatus, lastSaved, avgExtractedValue, allStats,
  todayStats, todayCount, todayExtractionRate, todayKd, weeklyStats, weekAvgLoot, weekLabel }) {
  const statusLabel = saveStatus === 'saving' ? '💾 Saving...' : saveStatus === 'saved' ? '✅ Local saved' : '';
  return (<>
    <div className="save-bar">
      <span className={`save-dot ${saveStatus}`}></span>
      <span className="save-text">{statusLabel}</span>
      {lastSaved && <span className="save-time">Last saved: {fmtTime(lastSaved.getTime())}</span>}
    </div>
    <div className="top-stats">
      <span className="ts-label">Avg Extracted Value · All Raids</span>
      <span className="ts-value gain">{avgExtractedValue != null ? fmt(avgExtractedValue) : '—'}</span>
      <span className="ts-note">{allStats.lootCount ? `from ${allStats.lootCount} logged loot value${allStats.lootCount > 1 ? 's' : ''}` : 'enter Extracted Value on raids to track'}</span>
    </div>
    <div className="combat-status">
      <div className="cs-header"><span className="cs-title">Today's Combat Status</span></div>
      <div className="cs-earnings">
        <span className="cs-earn-label">Earnings</span>
        <span className={`cs-earn-value ${todayStats.total >= 0 ? 'gain' : 'loss'}`}>{todayStats.total >= 0 ? '+' : ''}{fmt(todayStats.total)}</span>
      </div>
      <div className="cs-stats">
        <div className="cs-stat"><span className="cs-stat-value gain">{todayStats.kills}</span><span className="cs-stat-label">Operator Kills</span></div>
        <div className="cs-divider" />
        <div className="cs-stat"><span className="cs-stat-value gain">{todayExtractionRate}%</span><span className="cs-stat-label">Extraction</span></div>
        <div className="cs-divider" />
        <div className="cs-stat"><span className="cs-stat-value gain">{todayCount}</span><span className="cs-stat-label">Matches</span></div>
        <div className="cs-divider" />
        <div className="cs-stat"><span className="cs-stat-value gain">{todayKd}</span><span className="cs-stat-label">K/D</span></div>
      </div>
    </div>
    <div className="weekly-section">
      <div className="section-title">Weekly Earnings Statistics <span className="week-range">{weekLabel}</span></div>
      <div className="weekly-banner">
        <div className="weekly-stat"><span className="wlabel">Weekly Gross</span><span className="wvalue gain">{fmtM(weeklyStats.gross)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Weekly Net</span><span className={`wvalue ${weeklyStats.total >= 0 ? 'gain' : 'loss'}`}>{fmtM(weeklyStats.total)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Gear Risked</span><span className="wvalue small">{fmt(weeklyStats.gear)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Avg Loot / Extraction</span><span className="wvalue small gain">{weekAvgLoot != null ? fmt(weekAvgLoot) : '—'}</span></div>
      </div>
    </div>
  </>);
}