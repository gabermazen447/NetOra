import { useState } from 'react';
import { Globe, Menu, Moon, ShoppingBag, Sun, User, X } from 'lucide-react';
import type { AnnouncementConfig, Category, Lang, Theme } from '../types/store';
import { getTxt } from '../data/translations';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  storeName: string;
  lang: Lang;
  theme: Theme;
  cartCount: number;
  announcement: AnnouncementConfig;
  categories: Category[];
  activeCat: string | null;
  userEmail: string | null;
  onSelectHome: () => void;
  onSelectCategory: (catId: string | null) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  storeName,
  lang,
  theme,
  cartCount,
  announcement,
  categories,
  activeCat,
  userEmail,
  onSelectHome,
  onSelectCategory,
  onToggleLang,
  onToggleTheme,
  onOpenAccount,
  onOpenCart,
  onOpenAdmin,
}: HeaderProps) {
  const t = getTxt(lang);
  const [annDismissed, setAnnDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const annText = lang === 'ar' ? announcement.ar : announcement.en;
  const showAnnouncement = announcement.enabled && !annDismissed && annText.trim().length > 0;
  const visibleCats = categories.filter((c) => c.visible !== false).slice(0, 5);

  const handleCatClick = (catId: string | null) => {
    onSelectCategory(catId);
    setMobileMenuOpen(false);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const annStyleCls =
    announcement.style === 'accent'
      ? 'accent-bg border-b border-black/10'
      : announcement.style === 'light'
        ? 'bg-slate-100 text-slate-800 border-b border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800'
        : 'bg-slate-900 text-slate-100 dark:bg-slate-950 dark:text-slate-100 border-b border-slate-800/80';

  return (
    <>
      {showAnnouncement && (
        <div className={annStyleCls}>
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
            <p className="flex-1 text-center text-xs font-medium tracking-wide leading-relaxed">
              {annText.replace(/🔥\s*/g, '')}
            </p>
            <button
              type="button"
              onClick={() => setAnnDismissed(true)}
              aria-label="Dismiss announcement"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 h-[72px] w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/90">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onSelectHome}
              aria-label={storeName || 'NetOra'}
              className="rounded-xl p-1 -ms-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <BrandLogo size="md" />
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Categories"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <button
              type="button"
              onClick={() => handleCatClick(null)}
              className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 dark:hover:text-white ${
                activeCat === null
                  ? 'text-slate-900 dark:text-white font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-sky-600 dark:after:bg-sky-400'
                  : ''
              }`}
            >
              {t.all}
            </button>
            {visibleCats.map((cat) => {
              const isActive = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCatClick(cat.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 dark:hover:text-white ${
                    isActive
                      ? 'text-slate-900 dark:text-white font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-sky-600 dark:after:bg-sky-400'
                      : ''
                  }`}
                >
                  {cat[lang]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Utilities + Primary Cart Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label={theme === 'dark' ? t.light : t.dark}
              title={theme === 'dark' ? t.light : t.dark}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label={t.account}
              title={userEmail || t.account}
            >
              <User className="h-4 w-4" />
              {userEmail && (
                <span className="hidden xl:inline max-w-[90px] truncate">
                  {userEmail.split('@')[0]}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-3.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{t.cart}</span>
              <span className="font-mono text-xs tabular-nums opacity-90">
                ({cartCount})
              </span>
            </button>

            {/* Discreet owner access button preserved from original store */}
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin"
              className="h-8 w-4 shrink-0 bg-transparent opacity-0 cursor-default"
            />
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg dark:border-slate-800 dark:bg-[#0f1623] lg:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleCatClick(null)}
                className={`flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer ${
                  activeCat === null
                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.allFull}
              </button>
              {visibleCats.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCatClick(cat.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer ${
                    activeCat === cat.id
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat[lang]}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  setMobileMenuOpen(false);
                }}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Globe className="h-4 w-4" />
                <span>{t.langSwitch}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenAccount();
                  setMobileMenuOpen(false);
                }}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <User className="h-4 w-4" />
                <span>{t.account}</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
