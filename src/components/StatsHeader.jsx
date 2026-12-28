import { fmt, fmtM, fmtTime } from '../lib/format';

const DAILY_GOAL = 500000;

export default function StatsHeader({ saveStatus, lastSaved, avgExtractedValue, allStats,
  todayStats, todayCount, todayExtractionRate, todayKd, weeklyStats, weekAvgLoot, weekLabel, weeklyCount, weeklyExtRate,
  yesterdayStats, dayBeforeStats, yesterdayCount, dayBeforeCount, yesterdayExtRate, dayBeforeExtRate,
  onOpenQuarterly }) {
  const statusLabel = saveStatus === 'saving' ? '💾 Saving...' : saveStatus === 'saved' ? '✅ Local saved' : '';
  const goalProgress = Math.min(100, Math.max(0, (todayStats.total / DAILY_GOAL) * 100));
  const goalRemaining = Math.max(0, DAILY_GOAL - todayStats.total);
  const goalMet = todayStats.total >= DAILY_GOAL;

  const yesterdayWins = yesterdayStats.extractions;
  const yesterdayLosses = yesterdayCount - yesterdayWins;
  const dayBeforeWins = dayBeforeStats.extractions;
  const dayBeforeLosses = dayBeforeCount - dayBeforeWins;
  const dayLabel = (offset) => { const d = new Date(); d.setDate(d.getDate() - offset); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };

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
      <div className="cs-header"><span className="cs-title">Today's Combat Status</span><span className="day-date">{dayLabel(0)}</span></div>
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
        <span style={{ color: '#6a7a6a', fontSize: '0.75rem' }}>Target ⬡ {fmt(DAILY_GOAL)}</span>
      </div>
      <div style={{ background: '#101810', borderRadius: '6px', height: '8px', overflow: 'hidden', marginBottom: '6px' }}>
        <div style={{
          height: '100%',
          width: `${goalProgress}%`,
          background: goalMet ? '#6fdb6f' : goalProgress > 50 ? '#4a90e2' : '#e06060',
          transition: 'width 0.3s ease'
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
        <span style={{ color: goalMet ? '#6fdb6f' : '#bfe0bf', fontWeight: 'bold' }}>
          {goalMet ? '🎯 GOAL MET! Keep grinding if you have energy.' : `${fmt(Math.round(todayStats.total))} / ${fmt(DAILY_GOAL)} (${goalProgress.toFixed(0)}%)`}
        </span>
        {!goalMet && <span style={{ color: '#6a7a6a' }}>Remaining: {fmt(Math.round(goalRemaining))}</span>}
      </div>
    </div>

    <div className="recent-days">
      <div className="day-card">
        <span className="day-label">Yesterday <span className="day-date">{dayLabel(1)}</span></span>
        <span className={`day-net ${yesterdayStats.total >= 0 ? 'gain' : 'loss'}`}>
          {yesterdayStats.total >= 0 ? '+' : ''}{fmt(yesterdayStats.total)}
        </span>
        <div className="day-wl">
          <span className={`day-ext ${yesterdayExtRate !== '—' && parseInt(yesterdayExtRate) < 80 ? 'loss' : 'gain'}`}>
            {yesterdayExtRate}% ext
          </span>
          <span className="day-wl-badge">
            <span className="wl-kills">⚔ {yesterdayStats.kills}</span>
            <span className="wl-wins">{yesterdayWins}W</span>
            <span className="wl-losses">{yesterdayLosses}L</span>
          </span>
        </div>
        <span className="day-matches">{yesterdayCount} matches</span>
      </div>
      <div className="day-card">
        <span className="day-label">Day Before <span className="day-date">{dayLabel(2)}</span></span>
        <span className={`day-net ${dayBeforeStats.total >= 0 ? 'gain' : 'loss'}`}>
          {dayBeforeStats.total >= 0 ? '+' : ''}{fmt(dayBeforeStats.total)}
        </span>
        <div className="day-wl">
          <span className={`day-ext ${dayBeforeExtRate !== '—' && parseInt(dayBeforeExtRate) < 80 ? 'loss' : 'gain'}`}>
            {dayBeforeExtRate}% ext
          </span>
          <span className="day-wl-badge">
            <span className="wl-kills">⚔ {dayBeforeStats.kills}</span>
            <span className="wl-wins">{dayBeforeWins}W</span>
            <span className="wl-losses">{dayBeforeLosses}L</span>
          </span>
        </div>
        <span className="day-matches">{dayBeforeCount} matches</span>
      </div>
    </div>

    <div className="weekly-section">
      <div className="section-title">
        Weekly Earnings Statistics <span className="week-range">{weekLabel}</span>
        <button className="quarterly-btn" onClick={onOpenQuarterly}>📅 Quarterly</button>
      </div>
      <div className="weekly-banner">
        <div className="weekly-stat"><span className="wlabel">Weekly Gross</span><span className="wvalue gain">{fmtM(weeklyStats.gross)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Weekly Net</span><span className={`wvalue ${weeklyStats.total >= 0 ? 'gain' : 'loss'}`}>{fmtM(weeklyStats.total)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Gear Risked</span><span className="wvalue small">{fmt(weeklyStats.gear)}</span></div>
        <div className="weekly-divider" />
        <div className="weekly-stat"><span className="wlabel">Avg Loot / Extraction</span><span className="wvalue small gain">{weekAvgLoot != null ? fmt(weekAvgLoot) : '—'}</span></div>
      </div>
      <div className="weekly-substats">
        <span>{weeklyCount} runs · {weeklyExtRate}% ext · {weeklyStats.kills} kills</span>
      </div>
    </div>
  </>);
}
