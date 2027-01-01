import { useState } from 'react';
import { Minus, Plus, Store, Zap } from 'lucide-react';
import type { AppearanceConfig, Category, Lang, Merchant, Product } from '../types/store';
import { getTxt } from '../data/translations';
import { formatCurrency, getProductSellers, getSubText, isRefurbishedProduct } from '../lib/utils';
import { HardwareVisual } from './HardwareVisual';

interface ProductCardProps {
  product: Product;
  cats: Category[];
  merchants?: Merchant[];
  lang: Lang;
  currency: string;
  appearance: AppearanceConfig;
  inCartQty: number;
  onOpen: (pid: string) => void;
  onAdd: (pid: string, qty: number) => void;
  onBuyNow: (pid: string, qty: number) => void;
}

export function ProductCard({
  product,
  cats,
  merchants,
  lang,
  currency,
  appearance,
  inCartQty,
  onOpen,
  onAdd,
  onBuyNow,
}: ProductCardProps) {
  const t = getTxt(lang);
  const [reqQty, setReqQty] = useState(1);

  const img = (product.images || []).find(Boolean) || '';
  const isRefurb = isRefurbishedProduct(product);
  const sellers = isRefurb ? getProductSellers(product, merchants) : [];
  const totalAvailable = isRefurb
    ? sellers.reduce((sum, s) => sum + Number(s.stock || 0), 0)
    : Number(product.stock || 0);
  const inStock = totalAvailable > 0;
  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || 0);
  const hasDiscount = oldPrice > price && price > 0;
  const discountPct = hasDiscount ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const subLabel = getSubText(cats, product.cat, product.sub, lang);
  const safeQty = inStock ? Math.max(1, Math.min(reqQty, totalAvailable)) : 0;

  return (
    <article className="group flex h-full flex-col card-radius border border-slate-200/90 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700">
      {/* Uniform Studio Image Frame */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(product.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(product.id);
          }
        }}
        className="relative mb-4 aspect-[4/3] w-full overflow-hidden btn-radius bg-slate-100/90 p-3 dark:bg-slate-800/60 cursor-pointer"
      >
        {img ? (
          <img
            src={img}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center transition-transform duration-200 group-hover:scale-[1.02]">
            <HardwareVisual product={product} />
          </div>
        )}

        {appearance.showDiscountBadge && hasDiscount && (
          <span className="absolute top-2.5 start-2.5 rounded-md accent-bg px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
            -{discountPct}%
          </span>
        )}
      </div>

      {/* Quiet Unboxed Metadata Line */}
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="truncate">
          {subLabel}
          {product.condition ? (
            <>
              <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                {product.condition}
              </span>
            </>
          ) : null}
        </span>
        {appearance.showStockCount && (
          <span
            className={`shrink-0 font-medium tabular-nums ${
              inStock
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {inStock ? `${t.avail} (${totalAvailable})` : t.out}
          </span>
        )}
      </div>

      {/* Product Title */}
      <h3
        onClick={() => onOpen(product.id)}
        title={product.name}
        className="mb-3 line-clamp-2 min-h-[2.75rem] text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-[var(--netora-accent)] dark:text-slate-100 transition-colors cursor-pointer"
      >
        {product.name}
      </h3>

      {/* Bottom Baseline: Price + Requested Qty + Actions */}
      <div className="mt-auto space-y-3 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(price, currency)}
            </span>
            {hasDiscount && (
              <span className="font-mono text-xs font-medium tabular-nums text-slate-400 line-through dark:text-slate-500">
                {formatCurrency(oldPrice, currency)}
              </span>
            )}
          </div>

          {inCartQty > 0 && (
            <span className="font-mono text-[11px] font-semibold tabular-nums accent-text">
              {t.inCartLabel}: {inCartQty}
            </span>
          )}
        </div>

        {/* Requested Qty Selector (standard) OR Merchant indicator (refurbished) */}
        {!isRefurb ? (
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80">
            <span className="text-slate-500 dark:text-slate-400">{t.requestedQty}</span>
            <div className="inline-flex items-center btn-radius border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                disabled={!inStock || safeQty <= 1}
                onClick={(e) => {
                  e.stopPropagation();
                  setReqQty((v) => Math.max(1, v - 1));
                }}
                className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {safeQty}
              </span>
              <button
                type="button"
                disabled={!inStock || safeQty >= totalAvailable}
                onClick={(e) => {
                  e.stopPropagation();
                  setReqQty((v) => Math.min(totalAvailable, v + 1));
                }}
                className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Store className="h-3.5 w-3.5 accent-text" />
              <span>
                {sellers.length} {lang === 'ar' ? 'تجار متاحين' : 'sellers'}
              </span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {t.inCartLabel}: {inCartQty}
            </span>
          </div>
        )}

        <div className={`grid gap-2 ${appearance.showQuickBuy ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <button
            type="button"
            disabled={!inStock}
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product.id, safeQty || 1);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 btn-radius border border-slate-300 bg-transparent px-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>{t.add}</span>
          </button>

          {appearance.showQuickBuy && (
            <button
              type="button"
              disabled={!inStock}
              onClick={(e) => {
                e.stopPropagation();
                onBuyNow(product.id, safeQty || 1);
              }}
              className="inline-flex h-10 items-center justify-center gap-1.5 btn-radius accent-bg px-2 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>{t.orderNow}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
