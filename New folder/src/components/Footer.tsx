import { Mail, MessageCircle, Phone } from 'lucide-react';
import type { FooterConfig, Lang, StoreConfig } from '../types/store';
import { getTxt } from '../data/translations';
import { normalizeWaPhone } from '../lib/utils';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  store: StoreConfig;
  footer: FooterConfig;
  lang: Lang;
  onOpenAdmin: () => void;
}

export function Footer({ store, footer, lang, onOpenAdmin }: FooterProps) {
  const t = getTxt(lang);
  const wa = normalizeWaPhone(store.whatsapp);
  const tagline = lang === 'ar' ? footer.taglineAr : footer.taglineEn;

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0c1220]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2.5">
            <BrandLogo size="md" />
            {tagline && (
              <p className="max-w-md text-xs text-slate-500 dark:text-slate-400">{tagline}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600 dark:text-slate-300">
            {footer.showPhones && (
              <>
                <a
                  href={`tel:${wa}`}
                  className="inline-flex items-center gap-2 font-mono text-xs tabular-nums hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span dir="ltr">{store.whatsapp}</span>
                </a>

                {store.wallet && store.wallet !== store.whatsapp && (
                  <a
                    href={`tel:${store.wallet}`}
                    className="inline-flex items-center gap-2 font-mono text-xs tabular-nums hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span dir="ltr">{store.wallet}</span>
                  </a>
                )}
              </>
            )}

            {footer.showEmail && store.email && (
              <a
                href={`mailto:${store.email}`}
                className="inline-flex items-center gap-2 text-xs hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span dir="ltr">{store.email}</span>
              </a>
            )}

            {footer.showWhatsAppBtn && (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 btn-radius bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.waSupport}</span>
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {store.name} · {t.footerRights}
          </p>
          {footer.showAdminLink && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              {t.adminShortcutHint}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
