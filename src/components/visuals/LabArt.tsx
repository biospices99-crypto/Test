import type { LabId } from '../../types';

const G = '#D4B779';
const B = '#56B4E9';
const T = '#19B388';
const P = '#CC79A7';

/** Small hand-built SVG scenes, one per lab, used as card headers. */
export function LabArt({ lab, className = '' }: { lab: LabId; className?: string }) {
  return (
    <svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden role="presentation">
      <defs>
        <linearGradient id={`bg-${lab}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d4a55" />
          <stop offset="1" stopColor="#0f2a35" />
        </linearGradient>
        <filter id={`glow-${lab}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="240" height="110" fill={`url(#bg-${lab})`} />
      <g filter={`url(#glow-${lab})`}>{ART[lab]}</g>
    </svg>
  );
}

const helixPath = (x0: number, amp: number, phase: number) =>
  Array.from({ length: 41 }, (_, i) => {
    const x = x0 + i * 4;
    return `${i ? 'L' : 'M'}${x},${55 + amp * Math.sin(i * 0.5 + phase)}`;
  }).join(' ');

const ART: Record<LabId, JSX.Element> = {
  builder: (
    <>
      <path d={helixPath(40, 26, 0)} fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" />
      <path d={helixPath(40, 26, Math.PI)} fill="none" stroke={B} strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 40 + i * 11.4;
        const a = 26 * Math.sin(i * 1.425);
        return <line key={i} x1={x} y1={55 + a} x2={x} y2={55 - a} stroke={T} strokeWidth="1.6" opacity="0.7" />;
      })}
    </>
  ),
  pcr: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${36 + i * 50} 55)`} opacity={0.35 + i * 0.22}>
          <path d={`M0,-${10 + i * 6} C14,-6 -14,6 0,${10 + i * 6}`} fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" />
          <path d={`M0,-${10 + i * 6} C-14,-6 14,6 0,${10 + i * 6}`} fill="none" stroke={B} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <path d="M20,98 H220" stroke={G} strokeWidth="1.5" strokeDasharray="3 5" opacity="0.5" />
    </>
  ),
  detective: (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x={22 + i * 17} y="26" width="13" height="13" rx="3" fill={[G, B, T, P][i % 4]} opacity="0.85" />
          <rect x={22 + i * 17} y="70" width="13" height="13" rx="3" fill={[G, B, T, P][(i + (i === 5 ? 1 : 0)) % 4]} opacity={i === 5 ? 1 : 0.85} />
        </g>
      ))}
      <circle cx="146" cy="63" r="24" fill="none" stroke="#F5F0E4" strokeWidth="3.5" />
      <line x1="163" y1="81" x2="186" y2="102" stroke="#F5F0E4" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  crispr: (
    <>
      <path d={helixPath(20, 14, 0)} fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" transform="translate(0 -14)" />
      <path d={helixPath(20, 14, Math.PI)} fill="none" stroke={B} strokeWidth="3" strokeLinecap="round" transform="translate(0 -14)" />
      <path d="M120,10 L108,100" stroke="#F87171" strokeWidth="2.5" strokeDasharray="5 4" />
      <g transform="translate(150 66)">
        <circle r="17" fill="none" stroke={P} strokeWidth="3" />
        <path d="M-9,-9 L9,9 M-9,9 L9,-9" stroke={P} strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  ),
};
