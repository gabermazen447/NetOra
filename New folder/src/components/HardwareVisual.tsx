import type { Product } from '../types/store';

interface HardwareVisualProps {
  product: Pick<Product, 'cat' | 'sub' | 'name'>;
  className?: string;
}

export function HardwareVisual({ product, className = '' }: HardwareVisualProps) {
  const n = product.name.toLowerCase();
  const s = product.sub.toLowerCase();

  const isPoE = s.includes('poe') || n.includes('poe');
  const isManaged = s.includes('منجمنت') || n.includes('managed') || n.includes('108e');
  const isOutdoor = s.includes('خارجي') || n.includes('cpe') || n.includes('outdoor');
  const isRefurb = s.includes('مجددة') || n.includes('unifi') || n.includes('lite');
  const isPower = s.includes('كهرباء') || n.includes('power') || n.includes('3×');
  const isEthernet = product.cat === 'cables' && !isPower;
  const isSwitch = product.cat === 'switches';
  const isAp = product.cat === 'ap';

  if (isSwitch) {
    const portCount = 8;
    const variant = isPoE ? 'poe' : isManaged ? 'mgd' : 'std';
    const accentPrimary = isPoE ? '#f59e0b' : isManaged ? '#6366f1' : '#0ea5e9';
    const accentSecondary = isPoE ? '#38bdf8' : isManaged ? '#38bdf8' : '#10b981';

    return (
      <svg
        viewBox="0 0 320 200"
        className={`w-full h-full select-none ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`swAmbient-${variant}`} cx="50%" cy="56%" r="52%">
            <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.16" />
            <stop offset="55%" stopColor={accentSecondary} stopOpacity="0.08" />
            <stop offset="100%" stopColor={accentSecondary} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`swBody-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#142033" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={`swTop-${variant}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="45%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`swEdge-${variant}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={accentSecondary} stopOpacity="0.7" />
            <stop offset="50%" stopColor={accentPrimary} stopOpacity="0.95" />
            <stop offset="100%" stopColor={accentSecondary} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={`swSheen-${variant}`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#94a3b8" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft studio ambient color wash */}
        <ellipse cx="160" cy="112" rx="142" ry="62" fill={`url(#swAmbient-${variant})`} />

        {/* Subtle grounding shadow */}
        <ellipse cx="160" cy="151" rx="126" ry="10.5" fill="#0f172a" fillOpacity="0.18" />

        {/* Top perspective chassis */}
        <polygon
          points="56,70 264,70 284,92 36,92"
          fill={`url(#swTop-${variant})`}
          stroke="#475569"
          strokeWidth="0.7"
        />
        <polygon points="56,70 264,70 284,92 36,92" fill={`url(#swSheen-${variant})`} />

        {/* Subtle rack ear brackets */}
        <rect x="29" y="96" width="7" height="38" rx="1.5" fill="#334155" stroke="#475569" strokeWidth="0.6" />
        <rect x="284" y="96" width="7" height="38" rx="1.5" fill="#334155" stroke="#475569" strokeWidth="0.6" />
        <circle cx="32.5" cy="103" r="1.4" fill="#94a3b8" fillOpacity="0.7" />
        <circle cx="32.5" cy="127" r="1.4" fill="#94a3b8" fillOpacity="0.7" />
        <circle cx="287.5" cy="103" r="1.4" fill="#94a3b8" fillOpacity="0.7" />
        <circle cx="287.5" cy="127" r="1.4" fill="#94a3b8" fillOpacity="0.7" />

        {/* Main front faceplate */}
        <rect
          x="36"
          y="92"
          width="248"
          height="46"
          rx="4.5"
          fill={`url(#swBody-${variant})`}
          stroke="#475569"
          strokeWidth="0.8"
        />

        {/* Crisp colored accent bevel stripe across faceplate */}
        <rect x="37" y="92.5" width="246" height="2.4" rx="1.2" fill={`url(#swEdge-${variant})`} />

        {/* Brushed metal horizontal highlight */}
        <line x1="42" y1="96" x2="278" y2="96" stroke="#cbd5e1" strokeOpacity="0.1" strokeWidth="0.75" />

        {/* Left vent grille with subtle color indicator */}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1="46"
            y1={108 + i * 7}
            x2="58"
            y2={108 + i * 7}
            stroke={i === 0 ? accentSecondary : '#64748b'}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={i === 0 ? '0.65' : '0.45'}
          />
        ))}

        {/* Small color-coded port bank bay */}
        <rect
          x="67"
          y="99.5"
          width="186"
          height="32"
          rx="3"
          fill="#0b1220"
          fillOpacity="0.65"
          stroke="#334155"
          strokeWidth="0.6"
        />

        {/* RJ45 Port Array */}
        {Array.from({ length: portCount }).map((_, idx) => {
          const x = 72 + idx * 22.5;
          const isSpecial = isPoE ? idx < 4 : isManaged ? idx >= 6 : idx === 7;
          const ledLeft = isPoE && idx < 4 ? '#f59e0b' : idx % 2 === 0 ? '#10b981' : '#38bdf8';
          const ledRight = isManaged && idx >= 6 ? '#818cf8' : idx % 3 === 0 ? '#38bdf8' : '#475569';

          return (
            <g key={idx}>
              <rect
                x={x}
                y="103"
                width="17.5"
                height="20"
                rx="2"
                fill="#020617"
                stroke={isSpecial ? accentPrimary : '#475569'}
                strokeOpacity={isSpecial ? '0.6' : '0.8'}
                strokeWidth="0.75"
              />
              {/* Port latch recess */}
              <rect x={x + 5.5} y="104.5" width="6.5" height="3" rx="0.6" fill="#0f172a" />
              {/* Inner cavity */}
              <rect x={x + 3.5} y="108" width="10.5" height="10.5" rx="1" fill="#172033" />
              {/* Gold contact pins */}
              <line
                x1={x + 5.2}
                y1="110.2"
                x2={x + 12.2}
                y2="110.2"
                stroke="#fbbf24"
                strokeOpacity="0.85"
                strokeWidth="1.2"
                strokeDasharray="1.1 0.9"
              />
              {/* Active link / PoE status LEDs */}
              <rect
                x={x + 2}
                y="125.5"
                width="5.2"
                height="2.6"
                rx="0.9"
                fill={ledLeft}
                opacity="0.95"
              />
              <rect
                x={x + 10.2}
                y="125.5"
                width="5.2"
                height="2.6"
                rx="0.9"
                fill={ledRight}
                opacity={ledRight === '#475569' ? '0.55' : '0.9'}
              />
            </g>
          );
        })}

        {/* Port grouping color bar */}
        {isPoE && (
          <line x1="72" y1="101" x2="157" y2="101" stroke="#f59e0b" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
        )}
        {isManaged && (
          <line x1="72" y1="101" x2="247" y2="101" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        )}

        {/* Right status LED panel */}
        <circle cx="268" cy="107" r="2.4" fill="#10b981" />
        <circle cx="268" cy="107" r="4.5" fill="#10b981" fillOpacity="0.16" />
        <circle cx="268" cy="116" r="2.2" fill={accentPrimary} />
        <circle cx="268" cy="124.5" r="2.0" fill="#38bdf8" fillOpacity="0.65" />

        {/* Subtle chassis rubber feet */}
        <rect x="52" y="138" width="18" height="3.2" rx="1.2" fill="#020617" opacity="0.72" />
        <rect x="250" y="138" width="18" height="3.2" rx="1.2" fill="#020617" opacity="0.72" />

        {/* Minimal model label inside top surface */}
        <text
          x="160"
          y="83"
          textAnchor="middle"
          fontSize="7.4"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
          fill="#e2e8f0"
          fillOpacity="0.78"
          letterSpacing="1.6"
        >
          {isPoE ? '8-PORT GIGABIT PoE+' : isManaged ? '8-PORT SMART MANAGED' : '8-PORT GIGABIT SWITCH'}
        </text>
        {/* Subtle NetOra corner mark on top plate */}
        <text
          x="248"
          y="83"
          textAnchor="end"
          fontSize="6.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill={accentSecondary}
          fillOpacity="0.72"
          letterSpacing="0.5"
        >
          NetOra
        </text>
      </svg>
    );
  }

  if (isAp && isOutdoor) {
    return (
      <svg viewBox="0 0 320 200" className={`w-full h-full select-none ${className}`} aria-hidden="true">
        <ellipse cx="160" cy="170" rx="52" ry="8" fill="#0f172a" fillOpacity="0.12" />
        {/* Mounting pole */}
        <rect x="152" y="128" width="16" height="42" rx="2" fill="#64748b" />
        <rect x="144" y="124" width="32" height="8" rx="2" fill="#475569" />

        {/* Directional RF arcs */}
        <path d="M 218 68 A 48 48 0 0 1 218 112" fill="none" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        <path d="M 232 56 A 64 64 0 0 1 232 124" fill="none" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" opacity="0.32" />
        <path d="M 246 44 A 80 80 0 0 1 246 136" fill="none" stroke="#0284c7" strokeWidth="1.2" strokeLinecap="round" opacity="0.18" />

        {/* Weatherproof housing */}
        <rect x="116" y="34" width="88" height="106" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="122" y="40" width="76" height="94" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />

        {/* Antenna panel texture lines */}
        <line x1="136" y1="70" x2="184" y2="70" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="136" y1="100" x2="184" y2="100" stroke="#e2e8f0" strokeWidth="1" />

        {/* Signal indicator bar */}
        <rect x="152" y="114" width="16" height="3.5" rx="1.75" fill="#0284c7" opacity="0.85" />
        <text x="160" y="58" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#64748b" letterSpacing="1.4">
          5GHz CPE
        </text>
      </svg>
    );
  }

  if (isAp) {
    return (
      <svg viewBox="0 0 320 200" className={`w-full h-full select-none ${className}`} aria-hidden="true">
        <ellipse cx="160" cy="148" rx="76" ry="12" fill="#0f172a" fillOpacity="0.12" />

        {/* Outer disc shadow rim */}
        <circle cx="160" cy="96" r="66" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
        {/* Main dome surface */}
        <circle cx="160" cy="92" r="62" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
        {/* Subtle inner bevel */}
        <circle cx="160" cy="92" r="46" fill="none" stroke="#f1f5f9" strokeWidth="1.5" />

        {/* Classic Ubiquiti / Enterprise AP halo ring */}
        <circle
          cx="160"
          cy="92"
          r={isRefurb ? 24 : 18}
          fill="none"
          stroke={isRefurb ? '#0284c7' : '#38bdf8'}
          strokeWidth={isRefurb ? 3 : 2}
          opacity="0.85"
        />

        {/* Center disc detail */}
        <circle cx="160" cy="92" r="10" fill={isRefurb ? '#f8fafc' : '#e0f2fe'} opacity={isRefurb ? 1 : 0.45} />

        {/* Subtle label */}
        <text
          x="160"
          y="174"
          textAnchor="middle"
          fontSize="8"
          fontFamily="IBM Plex Mono, monospace"
          fill="#64748b"
          letterSpacing="1.5"
        >
          {isRefurb ? 'REFURBISHED · TESTED' : 'DUAL-BAND CEILING AP'}
        </text>
      </svg>
    );
  }

  if (isEthernet) {
    return (
      <svg viewBox="0 0 320 200" className={`w-full h-full select-none ${className}`} aria-hidden="true">
        <ellipse cx="160" cy="158" rx="92" ry="10" fill="#0f172a" fillOpacity="0.12" />
        {/* Pull box container */}
        <rect x="78" y="42" width="136" height="110" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <polygon points="78,42 104,28 240,28 214,42" fill="#1e293b" />
        <polygon points="214,42 240,28 240,138 214,152" fill="#334155" />

        {/* Cable dispenser ring */}
        <circle cx="146" cy="97" r="24" fill="#020617" stroke="#38bdf8" strokeWidth="1.5" opacity="0.9" />
        <circle cx="146" cy="97" r="10" fill="#0284c7" opacity="0.3" />

        {/* Coiled Cat6 copper line emerging */}
        <path
          d="M 146 97 C 190 97, 198 134, 244 134 C 266 134, 272 114, 260 100"
          fill="none"
          stroke="#0284c7"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* RJ45 plug tip */}
        <rect x="252" y="88" width="16" height="14" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.75" />
        <rect x="255" y="91" width="10" height="4" rx="0.5" fill="#f59e0b" />

        <text x="146" y="64" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#cbd5e1" letterSpacing="1.6">
          CAT6 · 305M
        </text>
        <text x="146" y="138" textAnchor="middle" fontSize="7" fontFamily="IBM Plex Mono, monospace" fill="#64748b" letterSpacing="1.2">
          PURE COPPER
        </text>
      </svg>
    );
  }

  if (isPower) {
    return (
      <svg viewBox="0 0 320 200" className={`w-full h-full select-none ${className}`} aria-hidden="true">
        <ellipse cx="160" cy="158" rx="76" ry="9" fill="#0f172a" fillOpacity="0.12" />
        {/* Concentric heavy cable coil */}
        {[54, 46, 38, 30].map((r, i) => (
          <ellipse
            key={r}
            cx="154"
            cy="96"
            rx={r}
            ry={r * 0.78}
            fill="none"
            stroke={i % 2 === 0 ? '#0f172a' : '#334155'}
            strokeWidth="6.5"
          />
        ))}
        {/* Exposed inner copper/neutral hints */}
        <path d="M 206 96 L 244 96" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
        <path d="M 244 92 L 260 92" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 244 96 L 260 96" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 244 100 L 260 100" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />

        <text x="160" y="176" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#64748b" letterSpacing="1.4">
          3 × 1.5MM · 100M
        </text>
      </svg>
    );
  }

  // Generic network accessory / patch panel
  return (
    <svg viewBox="0 0 320 200" className={`w-full h-full select-none ${className}`} aria-hidden="true">
      <ellipse cx="160" cy="148" rx="95" ry="9" fill="#0f172a" fillOpacity="0.1" />
      <rect x="68" y="76" width="184" height="48" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <rect
          key={idx}
          x={84 + idx * 26}
          y="90"
          width="18"
          height="20"
          rx="2"
          fill="#020617"
          stroke="#64748b"
          strokeWidth="0.75"
        />
      ))}
      <text x="160" y="150" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="#64748b" letterSpacing="1.5">
        NETWORK HARDWARE
      </text>
    </svg>
  );
}

export function HeroNetworkGraphic() {
  return (
    <svg
      viewBox="0 0 520 380"
      className="w-full h-full select-none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="netGrid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <linearGradient id="rackGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="55%" stopColor="#132033" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="rackEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <radialGradient id="heroSwGlow" cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#6366f1" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle technical drafting grid */}
      <rect width="520" height="380" fill="url(#netGrid)" className="text-slate-900 dark:text-slate-100" />
      <ellipse cx="260" cy="198" rx="205" ry="96" fill="url(#heroSwGlow)" />

      {/* Connection paths */}
      <path d="M 150 112 L 260 176" stroke="#0ea5e9" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.7" />
      <path d="M 378 106 L 260 176" stroke="#6366f1" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.6" />
      <path d="M 260 226 L 260 278" stroke="#10b981" strokeWidth="1.8" opacity="0.7" />
      <path d="M 136 296 L 384 296" stroke="#64748b" strokeWidth="1.2" opacity="0.35" />

      {/* Top Left Node: Indoor Ceiling Access Point */}
      <g transform="translate(88, 56)">
        <ellipse cx="62" cy="64" rx="48" ry="8" fill="#0f172a" fillOpacity="0.12" />
        <circle cx="62" cy="40" r="40" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <circle cx="62" cy="40" r="14" fill="none" stroke="#0284c7" strokeWidth="2.4" />
        <circle cx="62" cy="40" r="5" fill="#e0f2fe" />
        <text x="62" y="96" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" className="fill-slate-500 dark:fill-slate-400">
          ACCESS POINT
        </text>
      </g>

      {/* Top Right Node: Outdoor CPE Unit */}
      <g transform="translate(328, 42)">
        <ellipse cx="50" cy="76" rx="34" ry="7" fill="#0f172a" fillOpacity="0.12" />
        <rect x="22" y="10" width="56" height="62" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="38" y="54" width="24" height="3.5" rx="1.75" fill="#6366f1" />
        <path d="M 88 26 A 26 26 0 0 1 88 56" fill="none" stroke="#0ea5e9" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        <path d="M 97 18 A 36 36 0 0 1 97 64" fill="none" stroke="#6366f1" strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
        <text x="50" y="98" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" className="fill-slate-500 dark:fill-slate-400">
          OUTDOOR CPE
        </text>
      </g>

      {/* Central Focal Anchor: 8-Port PoE+ Switch */}
      <g transform="translate(106, 160)">
        <ellipse cx="154" cy="78" rx="148" ry="12" fill="#0f172a" fillOpacity="0.2" />
        <polygon points="18,0 290,0 308,18 0,18" fill="#334155" stroke="#475569" strokeWidth="0.7" />
        {/* Side rack ears */}
        <rect x="-7" y="22" width="7" height="40" rx="1.5" fill="#334155" stroke="#475569" strokeWidth="0.6" />
        <rect x="308" y="22" width="7" height="40" rx="1.5" fill="#334155" stroke="#475569" strokeWidth="0.6" />
        <rect x="0" y="18" width="308" height="49" rx="5" fill="url(#rackGrad)" stroke="#475569" strokeWidth="1" />
        {/* Subtle multi-color accent strip */}
        <rect x="1.5" y="18.5" width="305" height="2.6" rx="1.3" fill="url(#rackEdge)" />
        {/* Port recess bay */}
        <rect x="26" y="25" width="246" height="36" rx="3" fill="#0b1220" fillOpacity="0.7" stroke="#334155" strokeWidth="0.6" />
        {Array.from({ length: 8 }).map((_, idx) => {
          const x = 31 + idx * 30;
          const isPoePort = idx < 4;
          return (
            <g key={idx}>
              <rect
                x={x}
                y="29"
                width="22"
                height="24"
                rx="2"
                fill="#020617"
                stroke={isPoePort ? '#f59e0b' : '#38bdf8'}
                strokeOpacity="0.55"
                strokeWidth="0.8"
              />
              <rect x={x + 4.5} y="34" width="13" height="11" rx="1" fill="#172033" />
              <line
                x1={x + 6.5}
                y1="36.5"
                x2={x + 15.5}
                y2="36.5"
                stroke="#fbbf24"
                strokeOpacity="0.85"
                strokeWidth="1.2"
                strokeDasharray="1.4 1"
              />
              <rect
                x={x + 3.5}
                y="55.5"
                width="6"
                height="2.6"
                rx="0.9"
                fill={isPoePort ? '#f59e0b' : '#10b981'}
              />
              <rect
                x={x + 12.5}
                y="55.5"
                width="6"
                height="2.6"
                rx="0.9"
                fill={isPoePort ? '#38bdf8' : '#818cf8'}
                fillOpacity="0.85"
              />
            </g>
          );
        })}
        {/* Status LEDs */}
        <circle cx="290" cy="34" r="2.6" fill="#10b981" />
        <circle cx="290" cy="43" r="2.4" fill="#38bdf8" />
        <circle cx="290" cy="52" r="2.2" fill="#f59e0b" />
        <text x="154" y="12" textAnchor="middle" fontSize="8" fontWeight="600" fontFamily="IBM Plex Mono, monospace" fill="#e2e8f0" letterSpacing="2">
          NetOra · GIGABIT PoE+ CORE
        </text>
      </g>

      {/* Bottom Row Nodes: Managed + Cat6 Backbone */}
      <g transform="translate(96, 272)">
        <rect x="0" y="0" width="96" height="44" rx="6" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
        <text x="48" y="20" textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace" className="fill-slate-900 dark:fill-slate-100">
          Cat6
        </text>
        <text x="48" y="34" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" className="fill-slate-500 dark:fill-slate-400">
          305M COPPER
        </text>
      </g>

      <g transform="translate(212, 272)">
        <rect x="0" y="0" width="96" height="44" rx="6" className="fill-white dark:fill-slate-900 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
        <text x="48" y="20" textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace" className="fill-sky-700 dark:fill-sky-300">
          1 Gbps
        </text>
        <text x="48" y="34" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" className="fill-slate-500 dark:fill-slate-400">
          SWITCHING
        </text>
      </g>

      <g transform="translate(328, 272)">
        <rect x="0" y="0" width="96" height="44" rx="6" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
        <text x="48" y="20" textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace" className="fill-slate-900 dark:fill-slate-100">
          PoE+
        </text>
        <text x="48" y="34" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" className="fill-slate-500 dark:fill-slate-400">
          TESTED UNITS
        </text>
      </g>
    </svg>
  );
}
