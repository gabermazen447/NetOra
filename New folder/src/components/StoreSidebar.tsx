import { ChevronDown, RotateCcw, X } from 'lucide-react';
import type { Category, Lang, Product } from '../types/store';
import { getTxt } from '../data/translations';

interface StoreSidebarProps {
  openDesktop: boolean;
  openMobile: boolean;
  lang: Lang;
  currency: string;
  categories: Category[];
  products: Product[];
  activeCat: string | null;
  activeSub: string | null;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  featuredOnly: boolean;
  minPrice: string;
  maxPrice: string;
  onCloseMobile: () => void;
  onSelectCategory: (catId: string | null, sub?: string | null) => void;
  onToggleInStock: (v: boolean) => void;
  onToggleOnSale: (v: boolean) => void;
  onToggleFeatured: (v: boolean) => void;
  onChangeMinPrice: (v: string) => void;
  onChangeMaxPrice: (v: string) => void;
  onResetAll: () => void;
}

export function StoreSidebar({
  openDesktop,
  openMobile,
  lang,
  currency,
  categories,
  products,
  activeCat,
  activeSub,
  inStockOnly,
  onSaleOnly,
  featuredOnly,
  minPrice,
  maxPrice,
  onCloseMobile,
  onSelectCategory,
  onToggleInStock,
  onToggleOnSale,
  onToggleFeatured,
  onChangeMinPrice,
  onChangeMaxPrice,
  onResetAll,
}: StoreSidebarProps) {
  const t = getTxt(lang);
  const visibleCats = categories.filter((c) => c.visible !== false);
  const visibleIds = new Set(visibleCats.map((c) => c.id));
  const totalVisibleProducts = products.filter((p) => visibleIds.has(p.cat)).length;

  const hasFilters = Boolean(
    activeCat || activeSub || inStockOnly || onSaleOnly || featuredOnly || minPrice || maxPrice
  );

  const countByCat = (catId: string) => products.filter((p) => p.cat === catId).length;
  const countBySub = (catId: string, subAr: string) =>
    products.filter((p) => p.cat === catId && p.sub === subAr).length;

  const content = (
    <div className="flex h-full flex-col gap-6">
      {/* Header row */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800/80">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t.filtersTitle}</h3>
        <div className="flex items-center gap-2">
          {hasFilters && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 text-xs font-medium accent-text hover:opacity-80 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.resetAll}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close filters"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Categories Tree */}
      <div className="space-y-1">
        <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t.categoriesLabel}
        </p>

        <button
          type="button"
          onClick={() => {
            onSelectCategory(null, null);
            onCloseMobile();
          }}
          className={`flex w-full items-center justify-between btn-radius px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeCat === null
              ? 'accent-soft-bg font-semibold'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <span>{t.allFull}</span>
          <span className="font-mono text-xs tabular-nums opacity-70">{totalVisibleProducts}</span>
        </button>

        {visibleCats.map((cat) => {
          const isActive = activeCat === cat.id;
          const catCount = countByCat(cat.id);
          return (
            <div key={cat.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => onSelectCategory(isActive && !activeSub ? null : cat.id, null)}
                className={`flex w-full items-center justify-between btn-radius px-3 py-2 text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'accent-soft-bg font-semibold'
                    : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  {cat.subs.length > 0 && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                        isActive ? 'rotate-0' : '-rotate-90 rtl:rotate-90'
                      }`}
                    />
                  )}
                  <span className="truncate">{cat[lang]}</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-70">{catCount}</span>
              </button>

              {isActive && cat.subs.length > 0 && (
                <div className="ms-5 space-y-0.5 border-s border-slate-200 ps-2.5 py-1 dark:border-slate-800">
                  {cat.subs.map((sub) => {
                    const isSubActive = activeSub === sub[0];
                    const subCount = countBySub(cat.id, sub[0]);
                    return (
                      <button
                        key={sub[0]}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat.id, isSubActive ? null : sub[0]);
                          onCloseMobile();
                        }}
                        className={`flex w-full items-center justify-between btn-radius px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          isSubActive
                            ? 'font-semibold accent-text bg-slate-100 dark:bg-slate-800/80'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                        }`}
                      >
                        <span className="truncate">{sub[lang === 'ar' ? 0 : 1]}</span>
                        <span className="font-mono text-[11px] tabular-nums opacity-65">
                          {subCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Availability Checkboxes */}
      <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
        <p className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t.availabilityFilter}
        </p>
        <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => onToggleInStock(e.target.checked)}
              className="h-4 w-4 accent-[var(--netora-accent)]"
            />
            <span>{t.inStockOnly}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={onSaleOnly}
              onChange={(e) => onToggleOnSale(e.target.checked)}
              className="h-4 w-4 accent-[var(--netora-accent)]"
            />
            <span>{t.onSaleOnly}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => onToggleFeatured(e.target.checked)}
              className="h-4 w-4 accent-[var(--netora-accent)]"
            />
            <span>{t.featuredOnly}</span>
          </label>
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
        <p className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t.priceRange} ({currency})
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder={t.minPrice}
            value={minPrice}
            onChange={(e) => onChangeMinPrice(e.target.value)}
            className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 font-mono text-xs tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <input
            type="number"
            min={0}
            placeholder={t.maxPrice}
            value={maxPrice}
            onChange={(e) => onChangeMaxPrice(e.target.value)}
            className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 font-mono text-xs tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Side Panel */}
      {openDesktop && (
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-22 card-radius border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            {content}
          </div>
        </aside>
      )}

      {/* Mobile Slide-Over Side Panel */}
      {openMobile && (
        <div className="fixed inset-0 z-50 flex bg-slate-950/55 backdrop-blur-xs lg:hidden">
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-72 max-w-[85vw] overflow-y-auto border-e border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#0f1623]"
          >
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
