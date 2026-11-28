// Home backdrop: a soft, rounded gym with people training on machines (our own art, all SVG).
// A runner on a treadmill, a bench press and a lat pulldown, each looping gently. Decorative only;
// reduced motion stops the loops (global rule in styles.css).
const SKIN = ['#C98B63', '#8D5A3B', '#E3B48C'];
const L = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };

export default function GymScene() {
  return (
    <svg className="gym-scene" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gs-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262A32" /><stop offset="1" stopColor="#1C1F25" /></linearGradient>
      </defs>
      {/* Room: wall, windows, a lime stripe, the floor and a dumbbell rack. */}
      <rect width="400" height="240" fill="url(#gs-wall)" />
      {[20, 150, 280].map((x) => <g key={x}><rect x={x} y="18" width="100" height="62" rx="14" fill="#8FB4D9" opacity="0.35" /><path d={`M${x + 50} 22 V76 M${x + 4} 49 H${x + 96}`} stroke="#262A32" strokeWidth="4" {...L} /></g>)}
      <rect x="0" y="96" width="400" height="10" rx="5" fill="#C8FF00" />
      <rect x="0" y="198" width="400" height="42" fill="#2C3038" />
      <rect x="0" y="196" width="400" height="6" rx="3" fill="#1B1E23" />
      <g transform="translate(244 150)">
        <rect width="34" height="40" rx="8" fill="#3A3F48" />
        {[8, 20, 32].map((y) => <rect key={y} x="4" y={y - 4} width="26" height="6" rx="3" fill="#5E7268" />)}
      </g>

      {/* Treadmill runner */}
      <g>
        <rect x="26" y="188" width="120" height="12" rx="6" fill="#6B7C72" />
        <path className="gs-belt" d="M34 188 H138" stroke="#9FB2A6" strokeWidth="3" strokeDasharray="6 8" {...L} />
        <path d="M134 188 L142 136 M114 146 L140 142" stroke="#6B7C72" strokeWidth="6" {...L} />
        <rect x="130" y="124" width="26" height="14" rx="6" fill="#6B7C72" />
        <g className="gs-leg-b"><path d="M80 150 L86 170 L80 186" stroke="#2B4A3F" strokeWidth="10" {...L} /></g>
        <g className="gs-arm-a"><path d="M83 124 L76 138 L88 144" stroke={SKIN[0]} strokeWidth="7" {...L} /></g>
        <path d="M80 150 L84 120" stroke="#2F8A65" strokeWidth="17" {...L} />
        <g className="gs-leg-a"><path d="M80 150 L86 170 L80 186" stroke="#3B5A4F" strokeWidth="10" {...L} /></g>
        <g className="gs-arm-b"><path d="M83 124 L76 138 L88 144" stroke={SKIN[0]} strokeWidth="7" {...L} /></g>
        <circle cx="86" cy="105" r="10" fill={SKIN[0]} />
        <path d="M77 101 Q86 92 95 101" stroke="#2B1E16" strokeWidth="5" {...L} />
      </g>

      {/* Bench press */}
      <g>
        <path d="M172 118 V198 M228 118 V198" stroke="#8A9A90" strokeWidth="6" {...L} />
        <path d="M168 128 H176 M224 128 H232" stroke="#8A9A90" strokeWidth="5" {...L} />
        <rect x="164" y="166" width="82" height="10" rx="5" fill="#6B7C72" />
        <path d="M176 176 V196 M232 176 V196" stroke="#6B7C72" strokeWidth="6" {...L} />
        <path d="M220 164 L236 180 L238 196" stroke="#2B4A3F" strokeWidth="10" {...L} />
        <path d="M182 162 L222 162" stroke="#FF8A3D" strokeWidth="15" {...L} />
        <circle cx="172" cy="158" r="9" fill={SKIN[1]} />
        <g className="gs-press-arm"><path d="M188 160 V126" stroke={SKIN[1]} strokeWidth="7" {...L} /></g>
        <g className="gs-press-bar">
          <path d="M188 126 H210" stroke="#5E7268" strokeWidth="4" {...L} />
          <circle cx="188" cy="126" r="13" fill="#2B4A3F" /><circle cx="188" cy="126" r="5" fill="#8A9A90" />
        </g>
      </g>

      {/* Lat pulldown */}
      <g>
        <path d="M356 58 V198 M300 60 H358" stroke="#6B7C72" strokeWidth="8" {...L} />
        <circle cx="316" cy="62" r="6" fill="#8A9A90" />
        <g className="gs-cable"><path d="M316 66 V90" stroke="#9FB2A6" strokeWidth="2.5" {...L} /></g>
        <rect x="304" y="168" width="34" height="9" rx="4.5" fill="#6B7C72" />
        <path d="M321 177 V198" stroke="#6B7C72" strokeWidth="6" {...L} />
        <rect x="332" y="150" width="14" height="10" rx="5" fill="#8A9A90" />
        <path d="M318 168 L340 166 L342 196" stroke="#2B4A3F" strokeWidth="10" {...L} />
        <path d="M318 168 L316 134" stroke="#8CCB5E" strokeWidth="16" {...L} />
        <circle cx="316" cy="119" r="9" fill={SKIN[2]} />
        <path d="M308 116 Q316 106 325 116" stroke="#5A3A22" strokeWidth="5" {...L} />
        <g className="gs-pull-arm"><path d="M310 134 L302 90 M322 134 L330 90" stroke={SKIN[2]} strokeWidth="6.5" {...L} /></g>
        <g className="gs-pull-bar"><path d="M290 90 H342" stroke="#2B4A3F" strokeWidth="6" {...L} /></g>
      </g>
    </svg>
  );
}
