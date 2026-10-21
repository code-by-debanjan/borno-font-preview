import type { GuidePositions } from "./guideMath";

export function GuideLines({ positions, scrollTop }: { positions: GuidePositions; scrollTop: number }) {
  return (
    <div className="guide-viewport" aria-hidden="true">
      <svg className="guide-lines" width="100%" height="100%">
        <g transform={`translate(0 ${-scrollTop})`}>
          {Object.entries(positions).map(([label, y]) => (
            <g key={label}>
              <line data-guide={label} x1="16" x2="100%" y1={y} y2={y} />
              <text x="100%" y={y - 4} textAnchor="end">{label}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
