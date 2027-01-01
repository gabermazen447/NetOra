import { useEffect, useState } from 'react';
import { MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Store, X, Zap } from 'lucide-react';
import type { Lang, Merchant, Product, SellerOption } from '../types/store';
import { getTxt } from '../data/translations';
import { formatCurrency, getProductSellers } from '../lib/utils';
import { HardwareVisual } from './HardwareVisual';

interface RefurbishedOrderModalProps {
  product: Product | null;
  merchants?: Merchant[];
  lang: Lang;
  currency: string;
  initialMode: 'add' | 'buy';
  onClose: () => void;
  onConfirm: (payload: {
    pid: string;
    qty: number;
    seller: SellerOption;
    openCart: boolean;
  }) => void;
}

export function RefurbishedOrderModal({
  product,
  merchants,
  lang,
  currency,
  initialMode,
  onClose,
  onConfirm,
}: RefurbishedOrderModalProps) {
  const t = getTxt(lang);
  const sellers = product ? getProductSellers(product, merchants) : [];
  const firstInStock = sellers.find((s) => s.stock > 0) || sellers[0];

  const [selectedSellerId, setSelectedSellerId] = useState(firstInStock?.id || '');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const list = getProductSellers(product, merchants);
    const available = list.find((s) => s.stock > 0) || list[0];
    setSelectedSellerId(available?.id || '');
    setQty(1);
  }, [product, merchants]);

  if (!product || !sellers.length) return null;

  const selectedSeller = sellers.find((s) => s.id === selectedSellerId) || sellers[0];
  const maxStock = Math.max(0, Number(selectedSeller?.stock || 0));
  const safeQty = maxStock > 0 ? Math.min(qty, maxStock) : 0;
  const lineTotal = Number(selectedSeller?.price || 0) * safeQty;
  const thumb = (product.images || []).find(Boolean) || '';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.chooseSellerTitle}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto card-radius border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.chooseSellerTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.chooseSellerSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center btn-radius text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Product Compact Row */}
        <div className="flex items-center gap-3.5 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="h-14 w-18 shrink-0 overflow-hidden btn-radius bg-white p-1 border border-slate-200/70 dark:border-slate-800 dark:bg-slate-800">
            {thumb ? (
              <img
                src={thumb}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            ) : (
              <HardwareVisual product={product} />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {product.name}
            </p>
            {product.condition && (
              <p className="mt-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                {product.condition}
              </p>
            )}
          </div>
        </div>

        {/* Sellers Selection */}
        <div className="space-y-4 p-5">
          <div>
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <Store className="h-3.5 w-3.5 accent-text" />
              <span>{t.sellerLabel}</span>
            </p>

            <div className="space-y-2.5">
              {sellers.map((seller) => {
                const active = seller.id === selectedSeller.id;
                const available = seller.stock > 0;
                return (
                  <label
                    key={seller.id}
                    className={`flex cursor-pointer items-start justify-between gap-3 btn-radius border p-3.5 transition-colors ${
                      !available
                        ? 'cursor-not-allowed border-slate-200 opacity-50 dark:border-slate-800'
                        : active
                          ? 'accent-border accent-soft-bg'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <input
                        type="radio"
                        name="refSeller"
                        disabled={!available}
                        checked={active}
                        onChange={() => {
                          setSelectedSellerId(seller.id);
                          setQty((prev) => Math.max(1, Math.min(prev, seller.stock || 1)));
                        }}
                        className="mt-0.5 h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {seller.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {seller.condition && (
                            <span className="inline-flex items-center gap-1">
                              <ShieldCheck className="h-3 w-3 shrink-0" />
                              {seller.condition}
                            </span>
                          )}
                          {seller.city && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {seller.city}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-end">
                      <p className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(seller.price, currency)}
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                          available
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {available ? `${t.avail}: ${seller.stock}` : t.out}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Quantity Picker */}
          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.requestedQty}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {t.avail}: {maxStock} {t.pieces}
              </p>
            </div>
            <div className="inline-flex items-center btn-radius border border-slate-300 dark:border-slate-700">
              <button
                type="button"
                disabled={maxStock <= 0 || safeQty <= 1}
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Decrease"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {safeQty}
              </span>
              <button
                type="button"
                disabled={maxStock <= 0 || safeQty >= maxStock}
                onClick={() => setQty((v) => Math.min(maxStock, v + 1))}
                className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Increase"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Total Summary */}
          <div className="flex items-center justify-between btn-radius bg-slate-50 px-4 py-3 text-sm dark:bg-slate-900/70">
            <span className="font-medium text-slate-600 dark:text-slate-300">{t.total}</span>
            <span className="font-mono text-lg font-bold tabular-nums accent-text">
              {formatCurrency(lineTotal, currency)}
            </span>
          </div>

          {/* Confirm Actions */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={maxStock <= 0}
              onClick={() => {
                onConfirm({
                  pid: product.id,
                  qty: safeQty,
                  seller: selectedSeller,
                  openCart: false,
                });
                onClose();
              }}
              className={`inline-flex h-11 items-center justify-center gap-2 btn-radius px-4 text-sm font-semibold disabled:opacity-40 transition-colors cursor-pointer ${
                initialMode === 'add'
                  ? 'accent-bg'
                  : 'border border-slate-300 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t.add}</span>
            </button>

            <button
              type="button"
              disabled={maxStock <= 0}
              onClick={() => {
                onConfirm({
                  pid: product.id,
                  qty: safeQty,
                  seller: selectedSeller,
                  openCart: true,
                });
                onClose();
              }}
              className={`inline-flex h-11 items-center justify-center gap-2 btn-radius px-4 text-sm font-semibold disabled:opacity-40 transition-colors cursor-pointer ${
                initialMode === 'buy'
                  ? 'accent-bg'
                  : 'bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span>{t.orderNow}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
