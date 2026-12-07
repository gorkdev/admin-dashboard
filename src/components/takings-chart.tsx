/**
 * Main chart: today's cumulative takings against yesterday.
 * Today carries the brand colour and stops at the current time;
 * yesterday is a quiet neutral line for the whole day.
 */
const W = 800;
const H = 220;
const MAX = 20; // thousands of TL at the top line

const x = (hour: number) => (hour / 24) * W;
const y = (v: number) => H - (v / MAX) * H;

/** Smooth line through the points (monotone cubic, no overshoot). */
function path(points: [number, number][]) {
  if (points.length < 2) return "";
  const n = points.length;
  const dx = points.slice(1).map((p, i) => p[0] - points[i][0]);
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / dx[i]);
  const tangents = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    if (slope[i - 1] * slope[i] <= 0) return 0;
    return (slope[i - 1] + slope[i]) / 2;
  });
  let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const h = dx[i] / 3;
    d += `C${(x0 + h).toFixed(1)},${(y0 + tangents[i] * h).toFixed(1)} ${(x1 - h).toFixed(1)},${(y1 - tangents[i + 1] * h).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
}

export function TakingsChart({
  today,
  yesterday,
  nowHour,
  nowValue,
  label,
  topLabel,
  legend,
}: {
  today: number[];
  yesterday: number[];
  nowHour: number;
  nowValue: number;
  label: string;
  topLabel: string;
  legend: { today: string; yesterday: string };
}) {
  const yPoints = yesterday.map((v, h) => [x(h), y(v)] as [number, number]);
  const tPoints = [...today.map((v, h) => [x(h), y(v)] as [number, number]), [x(nowHour), y(nowValue)] as [number, number]];
  const tLine = path(tPoints);
  const tArea = `${tLine}L${x(nowHour).toFixed(1)},${H}L0,${H}Z`;

  return (
    <figure className="mt-6">
      <div className="relative">
        <span className="num absolute -top-5 right-0 text-xs leading-4 text-muted">{topLabel}</span>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full overflow-visible">
          <g stroke="var(--line)" strokeWidth="1" shapeRendering="crispEdges">
            <line x1="0" y1="0.5" x2={W} y2="0.5" strokeDasharray="2 4" />
            <line x1="0" y1={H / 2} x2={W} y2={H / 2} strokeDasharray="2 4" />
            <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} />
          </g>
          <path d={path(yPoints)} fill="none" stroke="var(--chart-past)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d={tArea} fill="var(--brand)" opacity="0.07" />
          <path d={tLine} fill="none" stroke="var(--brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <line
            x1={x(nowHour)}
            y1={y(nowValue)}
            x2={x(nowHour)}
            y2={H}
            stroke="var(--brand)"
            strokeOpacity="0.4"
            strokeDasharray="2 3"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={x(nowHour)} cy={y(nowValue)} r="4" fill="var(--brand)" stroke="var(--bg)" strokeWidth="2" />
        </svg>
      </div>
      <div className="mono mt-2 flex justify-between text-xs leading-4 text-muted" aria-hidden>
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:59</span>
      </div>
      <figcaption className="mt-3 flex gap-4 text-[13px] leading-[18px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-brand" />
          {legend.today}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-(--chart-past)" />
          {legend.yesterday}
        </span>
      </figcaption>
    </figure>
  );
}
