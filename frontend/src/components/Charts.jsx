export function LineChart({ points }) {
  const max = Math.max(4, Math.ceil(Math.max(...points.map((p) => p.value)) / 4) * 4);
  const x = (i) => 40 + (i * 540) / (points.length - 1);
  const y = (v) => 190 - (v / max) * 165;
  const line = points.map((p, i) => i
    ? `C${(x(i - 1) + x(i)) / 2},${y(points[i - 1].value)} ${(x(i - 1) + x(i)) / 2},${y(p.value)} ${x(i)},${y(p.value)}`
    : `M${x(0)},${y(p.value)}`).join(' ');
  return (
    <svg viewBox="0 0 600 220" className="chart" role="img" aria-label={points.map((p) => `${p.label} ${p.value}`).join(', ')}>
      {[0, 1, 2, 3, 4].map((n) => <g key={n}><line x1="40" x2="580" y1={y((max * n) / 4)} y2={y((max * n) / 4)} /><text x="24" y={y((max * n) / 4) + 4}>{(max * n) / 4}</text></g>)}
      <path d={`${line} L580,190 L40,190 Z`} fill="#0b72f022" />
      <path d={line} fill="none" stroke="#0b72f0" strokeWidth="2.5" />
      {points.map((p, i) => <g key={i}><circle cx={x(i)} cy={y(p.value)} r="5" /><text x={x(i)} y={y(p.value) - 10}>{p.value}</text><text x={x(i)} y="212">{p.label}</text></g>)}
    </svg>
  );
}

export function Donut({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  let at = 0;
  const stops = parts.map((p) => `${p.color} ${at}% ${(at += total ? (p.value / total) * 100 : 0)}%`);
  return (
    <div className="donutRow">
      <div className="donut" style={{ background: total ? `conic-gradient(${stops})` : '#dfe6f3' }}><div><b>{total}</b>Invoices</div></div>
      <ul>{parts.map((p) => <li key={p.label}><i style={{ background: p.color }} />{p.label} <span>({p.value})</span></li>)}</ul>
    </div>
  );
}