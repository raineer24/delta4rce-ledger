import { useState } from 'react';
import { fmt, fmtDT } from '../lib/format';

export default function TransactionList({ transactions, txNet, onRemove }) {
  const [expanded, setExpanded] = useState(false);
  const [all, setAll] = useState(false);
  if (transactions.length === 0) return null;
  const visible = all ? transactions : transactions.slice(0, 12);
  return (
    <div className="tx-section">
      <div className="list-head tx-head" onClick={() => setExpanded((v) => !v)}>
        <h2>Balance Transactions</h2>
        <span className={`tx-net ${txNet >= 0 ? 'gain' : 'loss'}`}>{transactions.length} entries · net {txNet >= 0 ? '+' : ''}{fmt(txNet)}</span>
        <span className="tx-caret">{expanded ? '▾ hide' : '▸ show'}</span>
      </div>
      {expanded && (<>
        <ul className="tx-list">
          {visible.map((tx) => (
            <li key={tx.id} className="tx-row">
              <div>
                <span className={`tx-amount ${tx.amount >= 0 ? 'gain' : 'loss'}`}>{tx.amount >= 0 ? '+' : ''}{fmt(tx.amount)}</span>
                <span className="tx-meta">{tx.type} · {fmtDT(tx.ts)}</span>
              </div>
              <button className="del-btn" onClick={() => onRemove(tx.id)}>✕</button>
            </li>
          ))}
        </ul>
        {!all && transactions.length > 12 && <button className="tx-more" onClick={() => setAll(true)}>Show all {transactions.length}</button>}
      </>)}
    </div>
  );
}