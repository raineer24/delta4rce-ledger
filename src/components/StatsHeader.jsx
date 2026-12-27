import { fmt } from '../lib/format';

const DAILY_GOAL = 500000;

export default function StatsHeader({ todayStats }) {
  if (!todayStats) return null;

  const goalProgress = Math.min(100, Math.max(0, (todayStats.total / DAILY_GOAL) * 100));
  const goalRemaining = Math.max(0, DAILY_GOAL - todayStats.total);
  const goalMet = todayStats.total >= DAILY_GOAL;

  return (
    <div className="stats-header" style={{ 
      background: '#1e1e1e', 
      padding: '1.5rem', 
      borderRadius: '8px', 
      marginBottom: '1.5rem',
      border: '1px solid #333'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.75rem' }}>
        <div>
          <span style={{ color: '#8fae8f', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Daily Profit Goal</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff', marginTop: '0.25rem' }}>
            {fmt(Math.round(todayStats.total))}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: '#6a7a6a', fontSize: '0.75rem' }}>Target ⬡ {fmt(DAILY_GOAL)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ 
        height: '8px', 
        background: '#2a2a2a', 
        borderRadius: '4px', 
        overflow: 'hidden',
        marginBottom: '0.75rem'
      }}>
        <div style={{
          height: '100%',
          width: `${goalProgress}%`,
          background: goalMet ? '#6fdb6f' : goalProgress > 50 ? '#4a90e2' : '#e06060',
          transition: 'width 0.3s ease'
        }} />
      </div>

      {/* Status Text: Celebratory, NOT a command to stop */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
        <span style={{ color: goalMet ? '#6fdb6f' : '#bfe0bf', fontWeight: 'bold' }}>
          {goalMet ? '🎯 GOAL MET! Keep grinding if you have energy.' : `${fmt(Math.round(todayStats.total))} / ${fmt(DAILY_GOAL)} (${goalProgress.toFixed(0)}%)`}
        </span>
        {!goalMet && <span style={{ color: '#6a7a6a' }}>Remaining: {fmt(Math.round(goalRemaining))}</span>}
      </div>
    </div>
  );
}
