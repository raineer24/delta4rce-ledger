import { fmt } from '../lib/format';

export default function Insights({ insights: i, dailyGoal, raidCount }) {
  if (!i || !i.count) return null;

  const currentHour = new Date().getHours();
  const isPastBedtime = currentHour >= 22;
  const isGoalReached = dailyGoal && raidCount >= dailyGoal;

  return (
    <div className="insights">
      <h2>🧠 Coach Panel</h2>
      
      {/* HARD STOP: Only triggers at or after 22:00 PH */}
      {isPastBedtime && (
        <div className="ins-card alert" style={{ borderColor: '#fc635f', backgroundColor: 'rgba(252, 99, 95, 0.1)' }}>
          <span className="ins-k">🛑 SLEEP RULE</span>
          <span className="ins-v loss">Past 22:00 PH</span>
          <span className="ins-s">Mandatory log off. Protect your sleep.</span>
        </div>
      )}

      {/* MILESTONE: Purely celebratory, no pressure to stop */}
      {isGoalReached && !isPastBedtime && (
        <div className="ins-card" style={{ borderColor: '#6fc7a0', backgroundColor: 'rgba(111, 199, 160, 0.1)' }}>
          <span className="ins-k">🎯 DAILY GOAL MET</span>
          <span className="ins-v gain">{dailyGoal} Runs</span>
          <span className="ins-s">Great session. Continue if you have the energy!</span>
        </div>
      )}

      <div className="ins-grid">
        <div className="ins-card">
          <span className="ins-k">Extraction</span>
          <span className={`ins-v ${i.extRate >= 80 ? 'gain' : 'loss'}`}>
            {i.extRate.toFixed(1)}%
          </span>
          <span className="ins-s">{i.ext}/{i.count} runs</span>
        </div>
        
        <div className="ins-card">
          <span className="ins-k">K / Raid</span>
          <span className="ins-v">{(i.kills / i.count).toFixed(2)}</span>
          <span className="ins-s">K/D {i.kd.toFixed(2)}</span>
        </div>
        
        <div className="ins-card">
          <span className="ins-k">Avg Net / Run</span>
          <span className={`ins-v ${i.avgNet >= 0 ? 'gain' : 'loss'}`}>
            {i.avgNet >= 0 ? '+' : ''}{fmt(Math.round(i.avgNet))}
          </span>
          <span className="ins-s">total {i.net >= 0 ? '+' : ''}{fmt(i.net)}</span>
        </div>
        
        <div className="ins-card">
          <span className="ins-k">Best Run</span>
          <span className="ins-v gain">
            {i.best ? '+' + fmt(i.best.net) : '—'}
          </span>
          <span className="ins-s">{i.best ? i.best.character : ''}</span>
        </div>
      </div>

      {Object.keys(i.modes).length > 0 && (
        <div className="ins-modes">
          {Object.entries(i.modes).map(([m, v]) => (
            <span key={m} className="ins-mode">
              {m.replace('Zero Dam - ', '')}: <strong>{v.n}</strong> runs · {((v.e / v.n) * 100).toFixed(0)}% ext
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
