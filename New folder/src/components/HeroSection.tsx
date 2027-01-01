import { ArrowDown, ShieldCheck, Truck, Wallet } from 'lucide-react';
import type { HeroConfig, Lang, TrustStripConfig } from '../types/store';
import { getTxt } from '../data/translations';
import { HeroNetworkGraphic } from './HardwareVisual';

interface HeroSectionProps {
  hero: HeroConfig;
  trustStrip: TrustStripConfig;
  lang: Lang;
  productCount: number;
  onBrowse: () => void;
}

const TRUST_ICONS = [Truck, ShieldCheck, Wallet];

export function HeroSection({
  hero,
  trustStrip,
  lang,
  productCount,
  onBrowse,
}: HeroSectionProps) {
  const t = getTxt(lang);
  const isAr = lang === 'ar';

  if (!hero.enabled && !trustStrip.enabled) return null;

  const kicker = isAr ? hero.kickerAr : hero.kickerEn;
  const title = (isAr ? hero.titleAr : hero.titleEn) || 'NETORA Store';
  const subtitle = isAr ? hero.subAr : hero.subEn;
  const ctaLabel = (isAr ? hero.ctaAr : hero.ctaEn) || t.browseCatalog;

  return (
    <section className="border-b border-slate-200/80 bg-gradient-to-b from-sky-50/60 via-white to-white dark:border-slate-800/80 dark:from-[#070b1a] dark:via-[#080e21] dark:to-[#050814]">
      {hero.enabled && (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Copy Column */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="mb-3.5 text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
                {kicker}
                {kicker && (
                  <span className="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="font-mono tabular-nums">
                  {productCount} {t.resultsCount}
                </span>
              </p>

              <h1 className="max-w-xl text-3xl font-bold leading-[1.2] tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[2.65rem] [text-wrap:balance]">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {subtitle}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBrowse}
                  className="inline-flex h-12 items-center justify-center gap-2.5 btn-radius accent-bg px-6 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{ctaLabel}</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Visual Column */}
            <div className="lg:col-span-6">
              <div className="relative flex h-full min-h-[240px] w-full items-center justify-center overflow-hidden card-radius border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60 sm:min-h-[300px] sm:p-6">
                {hero.image ? (
                  <img
                    src={hero.image}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="h-full max-h-[320px] w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="w-full max-w-[500px]">
                    <HeroNetworkGraphic />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin-editable 3-column Trust Strip */}
      {trustStrip.enabled && (
        <div
          className={`${hero.enabled ? 'border-t border-slate-200/80 dark:border-slate-800/80' : ''} bg-slate-50/70 dark:bg-[#090d16]/70`}
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 px-4 sm:grid-cols-3 sm:px-6">
            {trustStrip.items.map((item, idx) => {
              const Icon = TRUST_ICONS[idx] || ShieldCheck;
              const isLast = idx === 2;
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3.5 py-5 ${
                    !isLast
                      ? 'border-b border-slate-200/70 dark:border-slate-800/70 sm:border-b-0 sm:border-e sm:pe-6'
                      : ''
                  } ${idx === 1 ? 'sm:px-6' : idx === 2 ? 'sm:ps-6' : ''}`}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 accent-text" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {isAr ? item.titleAr : item.titleEn}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {isAr ? item.subAr : item.subEn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
