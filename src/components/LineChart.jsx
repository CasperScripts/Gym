// Tiny dependency-free line chart (SVG). `points` = [{ label, value }] oldest first.

export default function LineChart({ points, unit = '', height = 140 }) {
  if (points.length < 2) {
    return <p className="py-6 text-center text-sm text-zinc-500">Log at least 2 entries to see your trend.</p>
  }

  const width = 320
  const pad = { top: 12, right: 12, bottom: 22, left: 36 }
  const values = points.map((p) => p.value)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min -= 1
    max += 1
  }

  const x = (i) => pad.left + (i / (points.length - 1)) * (width - pad.left - pad.right)
  const y = (v) => pad.top + (1 - (v - min) / (max - min)) * (height - pad.top - pad.bottom)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ')
  const area = `${path} L${x(points.length - 1)},${height - pad.bottom} L${x(0)},${height - pad.bottom} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f97316" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[max, (min + max) / 2, min].map((v) => (
        <g key={v}>
          <line x1={pad.left} x2={width - pad.right} y1={y(v)} y2={y(v)} stroke="#27272a" />
          <text x={pad.left - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#71717a">
            {Math.round(v * 10) / 10}
            {unit}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#chartFill)" />
      <path d={path} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r="3" fill="#fb923c" />
      ))}
      <text x={pad.left} y={height - 6} fontSize="10" fill="#71717a">
        {points[0].label}
      </text>
      <text x={width - pad.right} y={height - 6} fontSize="10" fill="#71717a" textAnchor="end">
        {points.at(-1).label}
      </text>
    </svg>
  )
}
