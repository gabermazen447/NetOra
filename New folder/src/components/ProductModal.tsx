import { useEffect, useState } from 'react';
import { Maximize2, Minus, Plus, ShieldCheck, ShoppingBag, X, Zap } from 'lucide-react';
import type { Category, Lang, Merchant, Product } from '../types/store';
import { getTxt } from '../data/translations';
import { formatCurrency, getProductSellers, getSubText, isRefurbishedProduct } from '../lib/utils';
import { HardwareVisual } from './HardwareVisual';

interface ProductModalProps {
  product: Product | null;
  cats: Category[];
  merchants?: Merchant[];
  lang: Lang;
  currency: string;
  inCartQty: number;
  onClose: () => void;
  onAdd: (pid: string, qty: number) => void;
  onBuyNow: (pid: string, qty: number) => void;
  onZoom: (images: string[], startIndex: number) => void;
}

export function ProductModal({
  product,
  cats,
  merchants,
  lang,
  currency,
  inCartQty,
  onClose,
  onAdd,
  onBuyNow,
  onZoom,
}: ProductModalProps) {
  const t = getTxt(lang);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setImgIdx(0);
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  const images = (product.images || []).filter(Boolean);
  const mainImg = images[imgIdx] || images[0] || '';
  const isRefurb = isRefurbishedProduct(product);
  const sellers = isRefurb ? getProductSellers(product, merchants) : [];
  const stock = isRefurb
    ? sellers.reduce((sum, s) => sum + Number(s.stock || 0), 0)
    : Number(product.stock || 0);
  const inStock = stock > 0;
  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || 0);
  const hasDiscount = oldPrice > price && price > 0;
  const discountPct = hasDiscount ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const subLabel = getSubText(cats, product.cat, product.sub, lang);
  const catLabel = cats.find((c) => c.id === product.cat)?.[lang] || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 end-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Gallery Column */}
          <div className="border-b border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/40 md:col-span-6 md:border-b-0 md:border-e">
            <div
              onClick={() => {
                if (images.length) onZoom(images, imgIdx);
              }}
              className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-white p-4 border border-slate-200/70 dark:border-slate-800 dark:bg-slate-800/50 ${
                mainImg ? 'cursor-zoom-in group' : ''
              }`}
            >
              {mainImg ? (
                <>
                  <img
                    src={mainImg}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute bottom-3 end-3 flex items-center gap-1.5 rounded-md bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3 w-3" />
                    {t.clickZoom}
                  </span>
                </>
              ) : (
                <HardwareVisual product={product} />
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={`h-16 w-20 overflow-hidden rounded-lg border bg-white p-1 transition-all cursor-pointer dark:bg-slate-800 ${
                      i === imgIdx
                        ? 'border-sky-600 ring-2 ring-sky-500/25 dark:border-sky-400'
                        : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700'
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="flex flex-col p-6 md:col-span-6 md:p-8">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{catLabel}</span>
              <span aria-hidden="true">/</span>
              <span>{subLabel}</span>
              {product.condition && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    {product.condition}
                  </span>
                </>
              )}
            </div>

            <h2 className="pe-8 text-xl font-bold leading-snug text-slate-900 dark:text-white sm:text-2xl">
              {product.name}
            </h2>

            {product.description && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {product.description}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(price, currency)}
              </span>
              {hasDiscount && (
                <>
                  <span className="font-mono text-sm tabular-nums text-slate-400 line-through">
                    {formatCurrency(oldPrice, currency)}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 border-y border-slate-200/80 py-3.5 text-xs dark:border-slate-800">
              <span
                className={`font-semibold tabular-nums ${
                  inStock
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {inStock ? `${t.avail}: ${stock} ${t.pieces}` : t.out}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {t.specNote}
              </span>
              {inCartQty > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono font-semibold tabular-nums accent-text">
                    {t.inCartLabel}: {inCartQty}
                  </span>
                </>
              )}
            </div>

            <div className="mt-6 space-y-4">
              {!isRefurb ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t.requestedQty}
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                  <button
                    type="button"
                    disabled={!inStock || qty <= 1}
                    onClick={() => setQty((v) => Math.max(1, v - 1))}
                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                    {qty}
                  </span>
                  <button
                    type="button"
                    disabled={!inStock || qty >= stock}
                    onClick={() => setQty((v) => Math.min(stock, v + 1))}
                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  </div>
                </div>
              ) : (
                <div className="btn-radius bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
                  {t.chooseSellerSub}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    onAdd(product.id, qty);
                    onClose();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{inStock ? t.add : t.out}</span>
                </button>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    onBuyNow(product.id, qty);
                    onClose();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Zap className="h-4 w-4" />
                  <span>{inStock ? t.orderNow : t.out}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
