interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
  className = '',
}: BrandLogoProps) {
  const textSize =
    size === 'sm'
      ? 'text-[1.5rem]'
      : size === 'lg'
        ? 'text-[2.55rem]'
        : 'text-[1.95rem] sm:text-[2.22rem]';

  // Slightly refined fused geometric logo N with WiFi crown signal
  const markSize =
    size === 'sm'
      ? 'h-[1.52rem]'
      : size === 'lg'
        ? 'h-[2.62rem]'
        : 'h-[2.02rem] sm:h-[2.28rem]';

  return (
    <span
      dir="ltr"
      className={`inline-flex flex-col leading-none select-none shrink-0 ${className}`}
    >
      <span className="inline-flex items-baseline gap-0">
        {/* Bright Sculpted Ribbon-Logo "N" with WiFi arcs fused seamlessly onto "etOra" */}
        <svg
          viewBox="0 0 42 46"
          className={`${markSize} w-auto shrink-0 -me-[0.06em] translate-y-[0.06em] drop-shadow-[0_2px_6px_rgba(14,165,233,0.3)]`}
          aria-hidden="true"
        >
          <defs>
            {/* Left vertical pillar gradient (bright sky -> crisp azure) */}
            <linearGradient id="netoraPillarL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            {/* Right vertical pillar gradient (bright periwinkle -> cyan) */}
            <linearGradient id="netoraPillarR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
            {/* Sculpted diagonal folded ribbon gradient */}
            <linearGradient id="netoraRibbon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            {/* WiFi signal arcs gradient */}
            <linearGradient id="netoraWifi" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          {/* Crisp WiFi signal icon centered above the N */}
          <g fill="none" stroke="url(#netoraWifi)" strokeLinecap="round">
            <path d="M 10 6.5 Q 21 -1 32 6.5" strokeWidth="2.1" opacity="0.72" />
            <path d="M 14 10 Q 21 4.5 28 10" strokeWidth="2.1" opacity="0.92" />
          </g>
          <circle cx="21" cy="12.6" r="1.9" fill="#0ea5e9" />

          {/* Left sculpted angular pillar */}
          <polygon
            points="5,43 5,17.5 13.5,14 13.5,43"
            fill="url(#netoraPillarL)"
          />
          <polygon
            points="5,17.5 8.5,16 8.5,43 5,43"
            fill="#ffffff"
            fillOpacity="0.2"
          />

          {/* Right sculpted angular pillar */}
          <polygon
            points="27.5,43 27.5,15 36,11.5 36,39.5 27.5,43"
            fill="url(#netoraPillarR)"
          />
          <polygon
            points="32.5,13 36,11.5 36,39.5 32.5,41"
            fill="#ffffff"
            fillOpacity="0.18"
          />

          {/* Overlapping folded diagonal ribbon connecting top-left to bottom-right */}
          <polygon
            points="5,17.5 13.5,14 36,39.5 27.5,43"
            fill="url(#netoraRibbon)"
          />
          {/* Crisp diagonal specular highlight */}
          <line
            x1="13.2"
            y1="14.9"
            x2="35"
            y2="39.3"
            stroke="#e0f2fe"
            strokeWidth="1.2"
            strokeOpacity="0.78"
          />

          {/* Soft shadow notch under fold where ribbon meets right pillar */}
          <polygon
            points="27.5,29.5 32,34.8 27.5,36.8"
            fill="#0f172a"
            fillOpacity="0.18"
          />
        </svg>

        {showWordmark && (
          <span
            className={`font-display ${textSize} font-extrabold leading-none tracking-[-0.048em] whitespace-nowrap`}
          >
            <span className="text-slate-900 dark:text-white">et</span>
            <span className="bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 bg-clip-text text-transparent dark:from-sky-400 dark:via-cyan-300 dark:to-indigo-400">
              Ora
            </span>
          </span>
        )}
      </span>

      {showWordmark && subtitle && (
        <span className="mt-1 text-[10px] font-medium tracking-[0.14em] uppercase text-slate-400 dark:text-slate-500">
          {subtitle}
        </span>
      )}
    </span>
  );
}
