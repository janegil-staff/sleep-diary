// src/components/landing/NightPicture.js
// A small sleep chart (seven nights, in bed / asleep), like the sleep pattern on the dashboard.
// Decoration until there are screenshots from the app.
const HOURS = ["22", "00", "02", "04", "06", "08"];
const NIGHTS = [
  [96, 436, 124, 416],
  [112, 452, 148, 428],
  [88, 424, 108, 408],
  [128, 460, 188, 440],
  [104, 444, 132, 420],
  [140, 484, 168, 470],
  [132, 492, 152, 474],
];

export default function NightPicture({ className = "" }) {
  return (
    <svg viewBox="0 0 560 250" className={className} aria-hidden="true">
      <rect x="0.5" y="0.5" width="559" height="249" rx="16" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.14" />
      {HOURS.map((h, i) => (
        <g key={h}>
          <text x={40 + i * 96} y="30" textAnchor="middle" fontSize="12" fill="#c7d2fe">
            {h}
          </text>
          <path d={`M${40 + i * 96} 42V230`} stroke="#fff" strokeOpacity="0.1" />
        </g>
      ))}
      {NIGHTS.map(([from, to, sleep, wake], i) => (
        <g key={i} transform={`translate(0 ${i * 26 + 52})`}>
          <rect x={from} width={to - from} height="12" rx="6" fill="#a5b4fc" opacity="0.3" />
          <rect x={sleep} width={wake - sleep} height="12" rx="6" fill="#a5b4fc" />
        </g>
      ))}
    </svg>
  );
}
