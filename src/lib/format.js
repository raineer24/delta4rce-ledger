export const pad = (x) => String(x).padStart(2, '0');
export const fmt = (n) => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('en-US');
export const fmtM = (n) => (n < 0 ? '-' : '') + (Math.abs(n) / 1_000_000).toFixed(1) + 'M';
export const fmtTime = (ts) => {
  const d = new Date(ts);
  let hours = d.getHours();
  const minutes = pad(d.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
};
export const fmtDay = (ts) =>
  new Date(ts).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
export const isExtracted = (r) => (r.extracted !== undefined ? r.extracted : r.net >= 0);
export const nowDateStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const nowTimeStr = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const getWeekStart = () => {
  const now = new Date(); const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now); monday.setDate(diff); monday.setHours(0, 0, 0, 0); return monday;
};
export const getTodayStart = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
export const getYesterdayStart = () => {
  const t = new Date(); t.setDate(t.getDate() - 1); t.setHours(0, 0, 0, 0); return t;
};
export const getDayBeforeStart = () => {
  const t = new Date(); t.setDate(t.getDate() - 2); t.setHours(0, 0, 0, 0); return t;
};
export const get7DaysAgo = () => {
  const t = new Date(); t.setDate(t.getDate() - 7); t.setHours(0, 0, 0, 0); return t;
};
export const fmtWeekRange = (start) => {
  const end = new Date(start); end.setDate(start.getDate() + 6);
  return `${start.getMonth() + 1}.${start.getDate()}-${end.getMonth() + 1}.${end.getDate()}`;
};
export const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const mapShort = (m) => (m || '').replace('Zero Dam - ', '').replace('Bulk Session', 'Session');
export const raidTs = (r) => r.ts || new Date(r.date).getTime();
export const fmtDT = (ts) => { const d = new Date(ts); return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${fmtTime(ts)}`; };
export const parseSignedInt = (v) => parseInt(String(v).replace(/[−–—]/g, '-').replace(/[^0-9-]/g, ''), 10);
export const parseUnsignedInt = (v) => parseInt(String(v).replace(/[^0-9]/g, ''), 10);
