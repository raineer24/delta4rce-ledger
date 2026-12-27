import { fmt, fmtTime } from '../lib/format';

export default function TransactionList({ transactions, txNet, onRemove }) {
  if (!transactions.length) return null;

  return (
    <div className="tx-section">
      <div className="tx-header">
        <h3>Balance Transactions</h3>
        <span className={`tx-net ${txNet >= 0 ? 'gain' : 'loss'}`}>
          {transactions.length} entries · net {txNet >= 0 ? '+' : ''}{fmt(txNet)}
        </span>
      </div>
      <div className="tx-list">
        {transactions.map((t) => (
          <div key={t.id} className={`tx-row ${t.amount >= 0 ? 'gain' : 'loss'}`}>
            <div className="tx-amount">{t.amount >= 0 ? '+' : ''}{fmt(t.amount)}</div>
            <div className="tx-info">
              <div className="tx-type">{t.type}</div>
              <div className="tx-date">{fmtTime(t.ts)}</div>
            </div>
            <button className="tx-delete" onClick={() => onRemove(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}
