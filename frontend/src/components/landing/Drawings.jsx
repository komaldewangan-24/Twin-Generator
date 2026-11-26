// Small SVG drawings shared by the landing page and its design options.

export function MiniPlan() {
  return (
    <svg viewBox="0 0 320 210" role="img" aria-label="Floor plan with a table, four chairs, a sofa and the path the phone walked" className="w-full">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* grid */}
        <g stroke="#dde4e9" strokeWidth="1">
          {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={20 + i * 35} y1="16" x2={20 + i * 35} y2="176" />)}
          {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1="20" y1={16 + i * 40} x2="300" y2={16 + i * 40} />)}
        </g>
        {/* walls, with a gap for the window and the door */}
        <path d="M20 176V16H110M170 16H300V176H72M32 176H20" stroke="#0e1b26" strokeWidth="3" />
        <path d="M110 16H170" stroke="#1d55b8" strokeWidth="3" strokeDasharray="2 4" />
        <path d="M32 176A40 40 0 0 1 72 136" stroke="#a3afb9" strokeWidth="1.2" />
        {/* zone */}
        <rect x="86" y="62" width="128" height="90" rx="2" stroke="#1d55b8" strokeWidth="1.2" strokeDasharray="5 4" />
        {/* table + chairs */}
        <rect x="118" y="90" width="66" height="34" fill="#fff" stroke="#0e1b26" strokeWidth="1.6" />
        {[[126, 72], [160, 72], [126, 130], [160, 130]].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x} y={y} width="18" height="14" fill="#fff" stroke="#0e1b26" strokeWidth="1.4" />
        ))}
        {/* sofa */}
        <rect x="248" y="38" width="42" height="92" fill="#fff" stroke="#0e1b26" strokeWidth="1.6" />
        <rect x="248" y="38" width="10" height="92" fill="#0e1b26" opacity="0.1" />
        {/* the path the phone walked */}
        <path d="M44 150C60 120 70 60 100 52S214 54 232 100 214 160 150 164 70 168 44 150Z" stroke="#ff5a1f" strokeWidth="1.6" strokeDasharray="1 5" />
        <circle cx="44" cy="150" r="4" fill="#ff5a1f" stroke="#0e1b26" strokeWidth="1.2" />
        {/* dimension */}
        <g stroke="#4a5966" strokeWidth="1">
          <path d="M20 192H300M20 187V197M300 187V197" />
        </g>
      </g>
      <text x="160" y="206" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#4a5966">≈ 6.2 m</text>
    </svg>
  )
}

export function MiniOrbit() {
  return (
    <svg viewBox="0 0 260 150" role="img" aria-label="A camera orbiting a 3D room" className="w-full">
      <g fill="none" stroke="#2c4152" strokeWidth="1">
        <ellipse cx="130" cy="86" rx="112" ry="34" />
        <ellipse cx="130" cy="86" rx="76" ry="22" />
        <ellipse cx="130" cy="86" rx="40" ry="11" />
      </g>
      <g fill="none" stroke="#e9eef1" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M130 30 190 62v40l-60 24-60-24V62l60-32Z" />
        <path d="M70 62l60 24 60-24M130 86v40" />
      </g>
      <circle cx="130" cy="86" r="4" fill="#ff5a1f" stroke="#0b141c" strokeWidth="1.5" />
      <circle cx="218" cy="70" r="6" fill="#0b141c" stroke="#ff5a1f" strokeWidth="1.6" />
      <path d="M212 72 188 80" stroke="#ff5a1f" strokeWidth="1.2" strokeDasharray="3 3" />
    </svg>
  )
}
