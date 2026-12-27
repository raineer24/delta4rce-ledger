import { fmt, fmtM, fmtTime } from '../lib/format';

export default function StatsHeader({ saveStatus, lastSaved, avgExtractedValue, allStats,
  todayStats, todayCount, todayExtractionRate, todayKd, weeklyStats, weekAvgLoot, weekLabel,
  dailyGoal, setDailyGoal }) {
  const statusLabel = saveStatus === 'saving' ? '💾 Saving...' : saveStatus === 'saved' ? '✅ Local saved' : '';
  const goalNum = dailyGoal || 500000;
  const progress = goalNum > 0 ? Math.min(100, Math.max(0, (todayStats.total / goalNum) * 100)) : 0;
  const remaining = Math.max(0, goalNum - todayStats.total);
  const isMet = todayStats.total >= goalNum;

  const handleGoalChange = (e) => {
    const val = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(val)) setDailyGoal(val);
  };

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

    <div style={{ marginTop: '16px', background: '#141c14', border: '1px solid #243024', borderRadius: '10px', padding: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ color: '#8fae8f', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Daily Profit Goal</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#6a7a6a', fontSize: '0.75rem' }}>Target ⬡</span>
          <input
            type="text"
            inputMode="numeric"
            value={goalNum}
            onChange={handleGoalChange}
            style={{ width: '70px', background: '#101810', border: '1px solid #2a3a2a', borderRadius: '4px', color: '#e8f0e8', fontSize: '0.85rem', padding: '2px 6px' }}
          />
        </div>
      </div>
      <div style={{ background: '#101810', borderRadius: '6px', height: '8px', overflow: 'hidden', marginBottom: '6px' }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: isMet ? '#6fdb6f' : progress > 50 ? '#4a90e2' : '#e06060',
          transition: 'width 0.3s ease'
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
        <span style={{ color: isMet ? '#6fdb6f' : '#bfe0bf', fontWeight: 'bold' }}>
          {isMet ? '🛑 QUOTA MET. LOG OFF.' : `${fmt(Math.round(todayStats.total))} / ${fmt(goalNum)} (${progress.toFixed(0)}%)`}
        </span>
        {!isMet && <span style={{ color: '#6a7a6a' }}>Remaining: {fmt(Math.round(remaining))}</span>}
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
