import { useMemo } from 'react';
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

export default function StatsPage({ raids }) {
  const activeRaids = useMemo(() => (raids || []).filter(r => !r.session), [raids]);

  const hourlyData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({ 
      hour: i, 
      label: `${i.toString().padStart(2, '0')}:00`,
      runs: 0, 
      extracts: 0, 
      totalNet: 0 
    }));

    activeRaids.forEach(raid => {
      if (!raid.ts) return;
      const date = new Date(raid.ts);
      const h = date.getHours();
      hours[h].runs += 1;
      hours[h].totalNet += raid.net || 0;
      if (raid.extracted) hours[h].extracts += 1;
    });

    return hours.map(h => ({
      hour: h.label,
      extRate: h.runs > 0 ? ((h.extracts / h.runs) * 100).toFixed(1) : 0,
      avgNet: h.runs > 0 ? Math.round(h.totalNet / h.runs) : 0,
      runs: h.runs
    })).filter(h => h.runs > 0);
  }, [activeRaids]);

  return (
    <div style={{ padding: '1rem' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>📈 Deep Analytics</h2>
      
      <div style={{ width: '100%', height: 400, background: '#1e1e1e', padding: '1rem', borderRadius: '8px' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#ccc' }}>Hourly Performance (Ext % vs Avg Net)</h3>
        <ResponsiveContainer>
          <ComposedChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="hour" stroke="#888" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="left" orientation="left" stroke="#ff9800" tick={{ fontSize: 12 }} label={{ value: 'Ext %', angle: -90, position: 'insideLeft', fill: '#ff9800' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#4caf50" tick={{ fontSize: 12 }} label={{ value: 'Avg Net', angle: 90, position: 'insideRight', fill: '#4caf50' }} />
            <Tooltip contentStyle={{ background: '#222', border: '1px solid #444', borderRadius: '4px' }} itemStyle={{ color: '#fff' }} />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Bar yAxisId="right" dataKey="avgNet" fill="#4caf50" name="Avg Net P/L" barSize={20} />
            <Line yAxisId="left" type="monotone" dataKey="extRate" stroke="#ff9800" strokeWidth={2} name="Extraction %" dot={{ r: 4, fill: '#ff9800' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
