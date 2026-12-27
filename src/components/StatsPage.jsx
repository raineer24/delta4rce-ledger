import { useMemo } from 'react';
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine 
} from 'recharts';

export default function StatsPage({ raids }) {
  // Filter out bulk sessions and sort chronologically
  const activeRaids = useMemo(() => 
    (raids || []).filter(r => !r.session).sort((a, b) => new Date(a.ts) - new Date(b.ts)), 
    [raids]
  );

  // 1. Operator ROI & Safety Data
  const operatorData = useMemo(() => {
    const ops = {};
    activeRaids.forEach(r => {
      const op = r.operator || 'Unknown';
      if (!ops[op]) ops[op] = { net: 0, count: 0, extracts: 0 };
      ops[op].net += r.net || 0;
      ops[op].count += 1;
      if (r.extracted) ops[op].extracts += 1;
    });
    return Object.entries(ops)
      .map(([name, data]) => ({
        operator: name,
        avgNet: Math.round(data.net / data.count),
        extRate: parseFloat(((data.extracts / data.count) * 100).toFixed(1)),
        runs: data.count
      }))
      .sort((a, b) => b.avgNet - a.avgNet); // Sort by profitability
  }, [activeRaids]);

  // 2. Cumulative Net P/L Data
  const cumulativeData = useMemo(() => {
    let runningTotal = 0;
    return activeRaids.map((r, i) => {
      runningTotal += r.net || 0;
      return {
        raid: i + 1,
        net: r.net || 0,
        cumulative: runningTotal,
        extracted: r.extracted
      };
    });
  }, [activeRaids]);

  return (
    <div style={{ padding: '1rem' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>📈 Deep Analytics</h2>
      
      {/* Chart 1: Operator ROI & Safety */}
      <div style={{ width: '100%', height: 400, background: '#1e1e1e', padding: '1rem', borderRadius: '8px', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#ccc' }}>Operator ROI & Safety (Avg Net vs Ext %)</h3>
        <ResponsiveContainer>
          <ComposedChart data={operatorData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="operator" stroke="#888" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" orientation="left" stroke="#4caf50" tick={{ fontSize: 12 }} label={{ value: 'Avg Net', angle: -90, position: 'insideLeft', fill: '#4caf50' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#ff9800" tick={{ fontSize: 12 }} label={{ value: 'Ext %', angle: 90, position: 'insideRight', fill: '#ff9800' }} />
            <Tooltip contentStyle={{ background: '#222', border: '1px solid #444' }} itemStyle={{ color: '#fff' }} />
            <Legend />
            <Bar yAxisId="left" dataKey="avgNet" name="Avg Net P/L" barSize={30}>
              {operatorData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.avgNet >= 0 ? '#4caf50' : '#f44336'} />
              ))}
            </Bar>
            <Line yAxisId="right" type="monotone" dataKey="extRate" stroke="#ff9800" strokeWidth={2} name="Extraction %" dot={{ r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Chart 2: Cumulative Net P/L */}
      <div style={{ width: '100%', height: 400, background: '#1e1e1e', padding: '1rem', borderRadius: '8px' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#ccc' }}>Cumulative Net P/L (Per Raid)</h3>
        <ResponsiveContainer>
          <ComposedChart data={cumulativeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="raid" stroke="#888" tick={{ fontSize: 10 }} interval={Math.max(0, Math.floor(cumulativeData.length / 10))} />
            <YAxis yAxisId="left" orientation="left" stroke="#888" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#888" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#222', border: '1px solid #444' }} itemStyle={{ color: '#fff' }} />
            <Legend />
            <ReferenceLine yAxisId="left" y={0} stroke="#666" strokeDasharray="3 3" />
            <Bar yAxisId="left" dataKey="net" name="Net P/L" barSize={10}>
              {cumulativeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.net >= 0 ? '#4caf50' : '#f44336'} />
              ))}
            </Bar>
            <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke="#2196f3" strokeWidth={2} name="Cumulative Net" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
