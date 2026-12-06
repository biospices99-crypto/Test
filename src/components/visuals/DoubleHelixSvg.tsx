import type { CSSProperties } from 'react';
import type { Base } from '../../types';

const WIDTH = 200;
const HEIGHT = 480;
const PERIOD = 160;
const AMPLITUDE = 68;
const CENTER = WIDTH / 2;
const RUNGS_PER_PERIOD = 10;
const PAIRS: [Base, Base][] = [
  ['A', 'T'], ['C', 'G'], ['T', 'A'], ['G', 'C'], ['A', 'T'],
  ['G', 'C'], ['C', 'G'], ['T', 'A'], ['A', 'T'], ['C', 'G'],
];

const BASE_COLOR: Record<Base, string> = {
  A: '#E69F00',
  T: '#56B4E9',
  C: '#F0E442',
  G: '#CC79A7',
};

const START = -PERIOD;
const END = HEIGHT + PERIOD;

function strandPath(phase: number) {
  const points: string[] = [];
  for (let y = START; y <= END; y += 4) {
    const x = CENTER + AMPLITUDE * Math.sin((2 * Math.PI * y) / PERIOD + phase);
    points.push(`${x.toFixed(1)},${y}`);
  }
  return `M${points.join(' L')}`;
}

const strandA = strandPath(0);
const strandB = strandPath(Math.PI);

const rungs = Array.from({ length: ((END - START) / PERIOD) * RUNGS_PER_PERIOD }, (_, i) => {
  const y = START + (i * PERIOD) / RUNGS_PER_PERIOD + PERIOD / (RUNGS_PER_PERIOD * 2);
  const angle = (2 * Math.PI * y) / PERIOD;
  const xa = CENTER + AMPLITUDE * Math.sin(angle);
  const xb = CENTER - AMPLITUDE * Math.sin(angle);
  const depth = 0.45 + 0.55 * Math.abs(Math.cos(angle));
  const [left, right] = PAIRS[i % PAIRS.length];
  return { y, xa, xb, depth, left, right };
});

export function DoubleHelixSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id="helix-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.15" stopColor="white" stopOpacity="1" />
          <stop offset="0.85" stopColor="white" stopOpacity="1" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="helix-mask">
          <rect width={WIDTH} height={HEIGHT} fill="url(#helix-fade)" />
        </mask>
      </defs>
      <g mask="url(#helix-mask)">
        <g className="animate-helix-scroll" style={{ '--helix-period': `${PERIOD}px` } as CSSProperties}>
          {rungs.map(({ y, xa, xb, depth, left, right }) => {
            const mid = (xa + xb) / 2;
            return (
              <g key={y} opacity={depth}>
                <line x1={xa} y1={y} x2={mid} y2={y} stroke={BASE_COLOR[left]} strokeWidth={5} strokeLinecap="round" />
                <line x1={mid} y1={y} x2={xb} y2={y} stroke={BASE_COLOR[right]} strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}
          <path d={strandB} fill="none" stroke="#B8C7C4" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
          <path d={strandA} fill="none" stroke="#D4B779" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
