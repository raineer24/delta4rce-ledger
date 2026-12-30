import { fmt } from '../lib/format';

export default function Insights({ insights: i }) {
  if (!i || !i.count) return null;

  return (
    <div className="insights">
      <h2>🎮 Coach Panel</h2>
      <div className="ins-grid">
        <div className="ins-card"><span className="ins-k">Got Out Alive</span><span className={`ins-v ${i.extRate >= 80 ? 'gain' : 'loss'}`}>{i.extRate.toFixed(1)}%</span><span className="ins-s">{i.ext} of {i.count} runs</span></div>
        <div className="ins-card"><span className="ins-k">Fights Won / Run</span><span className="ins-v">{(i.kills / i.count).toFixed(2)}</span><span className="ins-s">Kills ÷ Deaths {i.kd.toFixed(2)}</span></div>
        <div className="ins-card"><span className="ins-k">Avg Profit / Run</span><span className={`ins-v ${i.avgNet >= 0 ? 'gain' : 'loss'}`}>{i.avgNet >= 0 ? '+' : ''}{fmt(Math.round(i.avgNet))}</span><span className="ins-s">All-time {i.net >= 0 ? '+' : ''}{fmt(i.net)}</span></div>
        <div className="ins-card"><span className="ins-k">Biggest Win</span><span className="ins-v gain">{i.best ? '+' + fmt(i.best.net) : '—'}</span><span className="ins-s">{i.best ? i.best.character : ''}</span></div>
        <div className="ins-card"><span className="ins-k">Runs Per Day</span><span className="ins-v">{i.avgDaily ? i.avgDaily.toFixed(1) : '—'}</span><span className="ins-s">Trust your energy</span></div>
        <div className="ins-card"><span className="ins-k">🔥 Win Streak</span><span className={`ins-v ${i.consecutiveProfitable === 0 ? 'loss' : (i.consecutiveProfitable >= 3 ? 'gain' : '')}`}>{i.consecutiveProfitable} in a row</span><span className="ins-s">{i.consecutiveProfitable ? 'Made ' + fmt(Math.round(i.streakNet / 1000)) + 'K in ' + i.consecutiveProfitable + ' runs' : 'Streak broken'}</span></div>
      </div>
      {Object.keys(i.modes).length > 0 && (
        <div className="ins-modes">
          {Object.entries(i.modes).map(([m, v]) => (
            <span key={m} className="ins-mode">{m.replace('Zero Dam - ', '')}: <strong>{v.n}</strong> runs · {((v.e / v.n) * 100).toFixed(0)}% survived</span>
          ))}
        </div>
      )}
    </div>
  );
}
