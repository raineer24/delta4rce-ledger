import { useState, useCallback } from 'react';
import './App.css';
import { useTracker } from './hooks/useTracker';
import { useEscapeClose } from './hooks/useEscapeClose';
import StatsHeader from './components/StatsHeader';
import RaidForm from './components/RaidForm';
import TransactionList from './components/TransactionList';
import RaidList from './components/RaidList';
import SessionModal from './components/SessionModal';
import LedgerModal from './components/LedgerModal';
import OperatorStats from './components/OperatorStats';
import Insights from './components/Insights';
import QuarterlyModal from './components/QuarterlyModal';
import StatsPage from './components/StatsPage';

export default function App() {
  const t = useTracker();
  const [activeView, setActiveView] = useState('dashboard');
  const [showSession, setShowSession] = useState(false);
  const [showLedger, setShowLedger] = useState(false);
  const [showQuarterly, setShowQuarterly] = useState(false);
  const closeAll = useCallback(() => { setShowSession(false); setShowLedger(false); setShowQuarterly(false); }, []);
  useEscapeClose(closeAll);

  const addTx = () => {
    const type = window.prompt('What was this?\n(e.g. Pharmacy/Craft OE2, Blacksite Upgrade, Armor Repair, Gear Purchase, Market Sale)', 'Pharmacy / Craft');
    if (!type) return;
    const isCost = window.confirm('Is this a COST (alloys leaving your balance)?\n\nOK = Expense (−)\nCancel = Income (+)');
    const amountStr = window.prompt('Amount (just the number, e.g. 10027):', '');
    if (amountStr === null) return;
    t.addTransaction(type.trim(), amountStr, isCost);
  };
  const sync = () => {
    const v = window.prompt('Current in-game balance (K, e.g., 15340):', String(Math.round(t.balance / 1000)));
    if (v === null) return;
    t.syncBalance(v);
  };

  return (
    <div className="app">
      <h1>Delta Force — Raid Ledger</h1>
      <p className="sub">Track Zero Dam net earnings in Tekniq Alloys</p>
      
      <nav style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #333', paddingBottom: '0.75rem' }}>
        <button 
          onClick={() => setActiveView('dashboard')}
          style={{ fontWeight: activeView === 'dashboard' ? 'bold' : 'normal', color: activeView === 'dashboard' ? '#fff' : '#888', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
        >
          📊 Dashboard
        </button>
        <button 
          onClick={() => setActiveView('stats')}
          style={{ fontWeight: activeView === 'stats' ? 'bold' : 'normal', color: activeView === 'stats' ? '#fff' : '#888', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
        >
          📈 Deep Stats
        </button>
      </nav>

      {activeView === 'dashboard' ? (
        <>
          <StatsHeader {...t} onOpenQuarterly={() => setShowQuarterly(true)} />
          <RaidForm balance={t.balance} allStats={t.allStats} loadoutCost={t.loadoutCost} setLoadoutCost={t.setLoadoutCost} lastOperator={t.lastOperator} addRaid={t.addRaid}
            onOpenSession={() => setShowSession(true)} onAddTx={addTx} onSync={sync}
            onOpenLedger={() => setShowLedger(true)} onExport={t.exportBackup} onImport={t.importBackup} />
          <Insights insights={t.insights} balance={t.balance} />
          <TransactionList transactions={t.transactions} txNet={t.txNet} onRemove={t.removeTransaction} />
          <RaidList raids={t.raids} count={t.count} txCount={t.transactions.length} raidGroups={t.raidGroups}
            raidBalances={t.raidBalances} onRemove={t.removeRaid} onEdit={t.editRaid} onReset={t.resetAll} />
          <OperatorStats stats={t.operatorStats} />
          {showSession && <SessionModal balance={t.balance} onClose={() => setShowSession(false)} onSave={t.saveSession} />}
          {showLedger && <LedgerModal ledgerDays={t.ledgerDays} onClose={() => setShowLedger(false)} />}
          {showQuarterly && <QuarterlyModal raids={t.raids} onClose={() => setShowQuarterly(false)} />}
        </>
      ) : (
        <StatsPage raids={t.raids} />
      )}
    </div>
  );
}
