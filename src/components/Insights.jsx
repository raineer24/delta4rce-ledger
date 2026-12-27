import { fmt } from '../lib/format';

export default function Insights({ insights: i, balance }) {
  if (!i || !i.count) return null;
  const GOAL = 5000000;
  const bullets = [];
  if (i.extRate >= 88.9) bullets.push({ t: 'good', m: `🏆 ${i.extRate.toFixed(1)}% extraction — elite (≥ your 88.9% benchmark).` });
  else if (i.extRate >= 80) bullets.push({ t: 'good', m: `✅ ${i.extRate.toFixed(1)}% extraction — above your 80% floor.` });
  else bullets.push({ t: 'bad', m: `⚠️ ${i.extRate.toFixed(1)}% extraction — BELOW your 80% floor. Slow down, farm edges only.` });
  if (i.lateDeaths > 0) bullets.push({ t: 'bad', m: `🌙 ${i.lateDeaths} death${i.lateDeaths > 1 ? 's' : ''} after 22:00 — violates sleep-first rule.` });
  const offMode = Object.entries(i.modes).filter(([m]) => /Normal|Hard/i.test(m));
  if (offMode.length) { const n = offMode.reduce((s, [, v]) => s + v.n, 0); bullets.push({ t: 'warn', m: `🎯 ${n} raid${n > 1 ? 's' : ''} on Normal/Hard — Easy needs Lv.4 gear. Confirm intentional.` }); }
  if (i.avgNet < 100000) bullets.push({ t: 'warn', m: `📉 Avg net ${fmt(Math.round(i.avgNet))} — under your 100–150K target. Review edge routes / extract ≥15:00.` });
  else bullets.push({ t: 'good', m: `💰 Avg net ${fmt(Math.round(i.avgNet))} — meets target.` });
  if (i.streak >= 3) bullets.push({ t: 'good', m: `🔥 ${i.streak}-run extraction streak.` });

  return (
    <div className="insights">
      <h2>🧠 Coach Panel</h2>
      <div className="ins-grid">
        <div className="ins-card"><span className="ins-k">Extraction</span><span className={`ins-v ${i.extRate >= 80 ? 'gain' : 'loss'}`}>{i.extRate.toFixed(1)}%</span><span className="ins-s">{i.ext}/{i.count} runs</span></div>
        <div className="ins-card"><span className="ins-k">Streak</span><span className="ins-v">{i.streak}🔥</span><span className="ins-s">consecutive ext</span></div>
        <div className="ins-card"><span className="ins-k">K / Raid</span><span className="ins-v">{(i.kills / i.count).toFixed(2)}</span><span className="ins-s">K/D {i.kd.toFixed(2)}</span></div>
        <div className="ins-card"><span className="ins-k">Avg Net / Run</span><span className={`ins-v ${i.avgNet >= 0 ? 'gain' : 'loss'}`}>{i.avgNet >= 0 ? '+' : ''}{fmt(Math.round(i.avgNet))}</span><span className="ins-s">total {i.net >= 0 ? '+' : ''}{fmt(i.net)}</span></div>
        <div className="ins-card"><span className="ins-k">Runs → 5M</span><span className="ins-v">{i.runsToGoal != null ? i.runsToGoal : '—'}</span><span className="ins-s">{fmt(Math.round(i.remaining / 1000))}K ⬡ left</span></div>
        <div className="ins-card"><span className="ins-k">Best Run</span><span className="ins-v gain">{i.best ? '+' + fmt(i.best.net) : '—'}</span><span className="ins-s">{i.best ? i.best.character : ''}</span></div>
        <div className="ins-card"><span className="ins-k">Worst Run</span><span className="ins-v loss">{i.worst ? fmt(i.worst.net) : '—'}</span><span className="ins-s">{i.worst ? i.worst.character : ''}</span></div>
        <div className="ins-card"><span className="ins-k">Balance</span><span className="ins-v">{fmt(Math.round(balance / 1000))}K</span><span className="ins-s">{((balance / GOAL) * 100).toFixed(1)}% of 5M</span></div>
      </div>
      {Object.keys(i.modes).length > 0 && (
        <div className="ins-modes">
          {Object.entries(i.modes).map(([m, v]) => (
            <span key={m} className="ins-mode">{m.replace('Zero Dam - ', '')}: <strong>{v.n}</strong> runs · {((v.e / v.n) * 100).toFixed(0)}% ext</span>
          ))}
        </div>
      )}
      <ul className="ins-bullets">
        {bullets.map((b, idx) => <li key={idx} className={`ins-b ${b.t}`}>{b.m}</li>)}
      </ul>
    </div>
  );
}
