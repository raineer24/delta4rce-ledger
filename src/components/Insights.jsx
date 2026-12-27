import { fmt } from '../lib/format';

export default function Insights({ insights: i, balance }) {
  if (!i || !i.count) return null;
  const GOAL = 5000000;

  return (
    <div className="insights">
      <h2>🧠 Coach Panel</h2>
      <div className="ins-grid">
        <div className="ins-card"><span className="ins-k">Extraction</span><span className={`ins-v ${i.extRate >= 80 ? 'gain' : 'loss'}`}>{i.extRate.toFixed(1)}%</span><span className="ins-s">{i.ext}/{i.count} runs</span></div>
        <div className="ins-card"><span className="ins-k">K / Raid</span><span className="ins-v">{(i.kills / i.count).toFixed(2)}</span><span className="ins-s">K/D {i.kd.toFixed(2)}</span></div>
        <div className="ins-card"><span className="ins-k">Avg Net / Run</span><span className={`ins-v ${i.avgNet >= 0 ? 'gain' : 'loss'}`}>{i.avgNet >= 0 ? '+' : ''}{fmt(Math.round(i.avgNet))}</span><span className="ins-s">total {i.net >= 0 ? '+' : ''}{fmt(i.net)}</span></div>
        <div className="ins-card"><span className="ins-k">Runs → 5M</span><span className="ins-v">{i.runsToGoal != null ? i.runsToGoal : '—'}</span><span className="ins-s">{fmt(Math.round(i.remaining / 1000))}K ⬡ left</span></div>
        <div className="ins-card"><span className="ins-k">Best Run</span><span className="ins-v gain">{i.best ? '+' + fmt(i.best.net) : '—'}</span><span className="ins-s">{i.best ? i.best.character : ''}</span></div>
        <div className="ins-card"><span className="ins-k">Balance</span><span className="ins-v">{fmt(Math.round(balance / 1000))}K</span><span className="ins-s">{((balance / GOAL) * 100).toFixed(1)}% of 5M</span></div>
      </div>
      {Object.keys(i.modes).length > 0 && (
        <div className="ins-modes">
          {Object.entries(i.modes).map(([m, v]) => (
            <span key={m} className="ins-mode">{m.replace('Zero Dam - ', '')}: <strong>{v.n}</strong> runs · {((v.e / v.n) * 100).toFixed(0)}% ext</span>
          ))}
        </div>
      )}
    </div>
  );
}
