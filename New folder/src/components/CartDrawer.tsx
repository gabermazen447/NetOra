import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Address,
  CartItem,
  Lang,
  Merchant,
  Order,
  PaymentMethod,
  PaymentSettings,
  Product,
  ShippingConfig,
  StoreConfig,
} from '../types/store';
import { EG_GOVS } from '../data/defaults';
import { getTxt } from '../data/translations';
import {
  formatCurrency,
  getGov,
  getProductSellers,
  hasCompleteAddress,
  normalizeWaPhone,
} from '../lib/utils';
import { HardwareVisual } from './HardwareVisual';

interface CartDrawerProps {
  open: boolean;
  lang: Lang;
  currency: string;
  cart: CartItem[];
  products: Product[];
  merchants?: Merchant[];
  address: Address;
  payMethod: PaymentMethod;
  payRef: string;
  paymentSettings: PaymentSettings;
  shipping: ShippingConfig;
  store: StoreConfig;
  onClose: () => void;
  onUpdateQty: (pid: string, qty: number, sellerId?: string) => void;
  onRemoveItem: (pid: string, sellerId?: string) => void;
  onUpdateAddress: (addr: Address) => void;
  onUpdatePayMethod: (method: PaymentMethod) => void;
  onUpdatePayRef: (ref: string) => void;
  onPlaceOrder: () => Promise<Order | null>;
  onNotify: (msg: string) => void;
}

export function CartDrawer({
  open,
  lang,
  currency,
  cart,
  products,
  merchants,
  address,
  payMethod,
  payRef,
  paymentSettings,
  shipping,
  store,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onUpdateAddress,
  onUpdatePayMethod,
  onUpdatePayRef,
  onPlaceOrder,
  onNotify,
}: CartDrawerProps) {
  const t = getTxt(lang);
  const [step, setStep] = useState<1 | 2>(1);
  const [addrError, setAddrError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setStep(1);
      setAddrError('');
      setCompletedOrder(null);
    }
  }, [open]);

  if (!open) return null;

  const isAr = lang === 'ar';
  const gov = getGov(address.govId);
  const cartKey = (item: { pid: string; sellerId?: string }) =>
    `${item.pid}__${item.sellerId || ''}`;

  const detailedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.pid);
      if (!product) return null;
      const seller = ci.sellerId
        ? getProductSellers(product, merchants).find((s) => s.id === ci.sellerId)
        : undefined;
      const unitPrice = ci.unitPrice ?? seller?.price ?? product.price;
      const maxStock = seller ? seller.stock : product.stock;
      return { ...ci, product, unitPrice, maxStock, line: unitPrice * ci.qty };
    })
    .filter(Boolean) as Array<
    CartItem & { product: Product; unitPrice: number; maxStock: number; line: number }
  >;

  const subtotal = detailedItems.reduce((acc, item) => acc + item.line, 0);
  const freeThreshold = Number(shipping.freeThreshold || 0);
  const meetsFreeThreshold = freeThreshold > 0 && subtotal >= freeThreshold;
  const shipFee =
    detailedItems.length && shipping.mode === 'gov' && !meetsFreeThreshold
      ? Number(shipping.rates?.[gov.id] || 0)
      : 0;
  const totalDue = subtotal + shipFee;

  const enabledMethods: PaymentMethod[] = [];
  if (paymentSettings.codEnabled) enabledMethods.push('cod');
  if (paymentSettings.instapayEnabled) enabledMethods.push('instapay');
  if (paymentSettings.walletEnabled) enabledMethods.push('wallet');
  const effectivePayMethod: PaymentMethod = enabledMethods.includes(payMethod)
    ? payMethod
    : enabledMethods[0] || 'cod';
  const payAccount = effectivePayMethod === 'wallet' ? store.wallet : store.instapay;
  const transferNote = isAr ? paymentSettings.noteAr : paymentSettings.noteEn;

  const payLabel = (m: PaymentMethod) =>
    m === 'wallet' ? t.wallet : m === 'cod' ? t.cod : t.instapay;

  const handleNextStep = () => {
    if (!hasCompleteAddress(address)) {
      setAddrError(t.addrReq);
      return;
    }
    setAddrError('');
    setStep(2);
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const order = await onPlaceOrder();
      if (order) setCompletedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  const buildWaLink = (order: Order) => {
    const wa = normalizeWaPhone(store.whatsapp);
    const shipLine =
      order.shippingMode === 'gov'
        ? `${t.shipping}: ${order.shippingFee} ${currency}`
        : `${t.shipping}: ${t.freeShip}`;
    const orderPayAcc = order.payment === 'wallet' ? store.wallet : store.instapay;
    const msg = [
      store.name,
      `${t.orderCodeLabel}: ${order.orderCode}`,
      `${order.address.name} (${order.address.phone})`,
      ...order.items.map(
        (i) => `• ${i.name}${i.sellerName ? ` (${i.sellerName})` : ''} ×${i.qty}`
      ),
      shipLine,
      `${payLabel(order.payment)}: ${orderPayAcc}`,
      order.payRef ? `Ref: ${order.payRef}` : '',
      `Total: ${order.total} ${currency}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  };

  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs">
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.cart}
        className="flex h-full w-full max-w-md flex-col border-s border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f1623]"
      >
        {/* Drawer Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4.5 w-4.5 text-slate-700 dark:text-slate-300" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.cart}
            </h2>
            {!completedOrder && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                ({detailedItems.reduce((s, i) => s + i.qty, 0)})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {completedOrder ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.codConfirmed}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.codConfirmedSub}
              </p>

              <div className="mt-6 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-start dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">{t.orderCodeLabel}</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {completedOrder.orderCode}
                  </span>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {completedOrder.items.map((item) => (
                    <div key={cartKey(item)} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.name} ×{item.qty}
                        {item.sellerName && (
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {t.sellerLabel}: {item.sellerName}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 font-mono tabular-nums">
                        {formatCurrency(item.price * item.qty, currency)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                  <span>{t.total}</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(completedOrder.total, currency)}
                  </span>
                </div>
              </div>

              {completedOrder.payment !== 'cod' && (
                <a
                  href={buildWaLink(completedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.waSendOrder}</span>
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : !detailedItems.length ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {t.emptyCart}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                {t.emptyCartHint}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 h-10 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Items List */}
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {detailedItems.map(({ pid, qty, sellerId, sellerName, product, maxStock, line }) => {
                  const thumb = (product.images || []).find(Boolean) || '';
                  return (
                    <div key={cartKey({ pid, sellerId })} className="flex gap-3.5 py-3.5 first:pt-0">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 p-1.5 dark:bg-slate-800/70">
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
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                              {product.name}
                            </h3>
                            {sellerName && (
                              <p className="mt-0.5 truncate text-[11px] font-medium accent-text">
                                {t.sellerLabel}: {sellerName}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(pid, sellerId)}
                            aria-label={t.rm}
                            className="shrink-0 p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() =>
                                qty <= 1
                                  ? onRemoveItem(pid, sellerId)
                                  : onUpdateQty(pid, qty - 1, sellerId)
                              }
                              className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="Decrease"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs tabular-nums text-slate-900 dark:text-white">
                              {qty}
                            </span>
                            <button
                              type="button"
                              disabled={qty >= maxStock}
                              onClick={() => onUpdateQty(pid, qty + 1, sellerId)}
                              className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="Increase"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatCurrency(line, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 2-Step Checkout Progress Bar */}
              <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div
                  className={`border-b-2 pb-2 text-xs font-semibold transition-colors ${
                    step === 1
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                      : 'border-emerald-500 text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  1. {t.step1}
                </div>
                <div
                  className={`border-b-2 pb-2 text-xs font-semibold transition-colors ${
                    step === 2
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                      : 'border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-500'
                  }`}
                >
                  2. {t.step2}
                </div>
              </div>

              {step === 1 ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder={t.fullName}
                    value={address.name}
                    onChange={(e) => onUpdateAddress({ ...address, name: e.target.value })}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="tel"
                    dir="ltr"
                    placeholder={t.phone}
                    value={address.phone}
                    onChange={(e) => onUpdateAddress({ ...address, phone: e.target.value })}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={gov.id}
                      onChange={(e) => {
                        const nextGov = getGov(e.target.value);
                        onUpdateAddress({
                          ...address,
                          govId: nextGov.id,
                          area: nextGov.areas[0][0],
                        });
                      }}
                      className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {EG_GOVS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g[lang]}
                        </option>
                      ))}
                    </select>

                    <select
                      value={address.area}
                      onChange={(e) => onUpdateAddress({ ...address, area: e.target.value })}
                      className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {gov.areas.map((a) => (
                        <option key={a[0]} value={a[0]}>
                          {a[isAr ? 0 : 1]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    placeholder={t.address}
                    value={address.details}
                    onChange={(e) => onUpdateAddress({ ...address, details: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  {addrError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {addrError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Compact Address Summary */}
                  <div className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-900/70">
                    <div className="space-y-0.5 text-slate-700 dark:text-slate-300">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {address.name} · <span dir="ltr">{address.phone}</span>
                      </p>
                      <p>
                        {gov[lang]} - {address.area} - {address.details}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
                    >
                      <BackIcon className="h-3 w-3" />
                      {t.backAddr}
                    </button>
                  </div>

                  {/* Payment Options */}
                  <div className="space-y-2">
                    {enabledMethods.length ? (
                      enabledMethods.map((method) => {
                        const active = effectivePayMethod === method;
                        return (
                          <label
                            key={method}
                            className={`flex cursor-pointer items-center gap-3 btn-radius border px-3.5 py-3 transition-colors ${
                              active
                                ? 'accent-border accent-soft-bg'
                                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                            }`}
                          >
                            <input
                              type="radio"
                              name="payMethod"
                              value={method}
                              checked={active}
                              onChange={() => onUpdatePayMethod(method)}
                              className="h-4 w-4 accent-[var(--netora-accent)]"
                            />
                            <div className="min-w-0">
                              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {payLabel(method)}
                              </span>
                              <span className="mt-0.5 block text-[11px] font-light text-slate-500 dark:text-slate-400">
                                {t.shippingRecipientNote}
                              </span>
                            </div>
                          </label>
                        );
                      })
                    ) : (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {t.noPaymentEnabled}
                      </p>
                    )}
                  </div>

                  {enabledMethods.length > 0 && effectivePayMethod !== 'cod' && (
                    <div className="space-y-3 btn-radius border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {effectivePayMethod === 'wallet' ? t.walletInfo : t.instapayInfo}
                          </p>
                          <p
                            dir="ltr"
                            className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white"
                          >
                            {payAccount}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(payAccount);
                            onNotify(t.copied);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 btn-radius border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.copy}</span>
                        </button>
                      </div>
                      {transferNote && (
                        <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {transferNote}
                        </p>
                      )}
                      <input
                        type="text"
                        placeholder={t.refNote}
                        value={payRef}
                        onChange={(e) => onUpdatePayRef(e.target.value)}
                        className="h-10 w-full btn-radius border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Totals & CTA Footer */}
        {!completedOrder && detailedItems.length > 0 && (
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/80 px-5 py-4 dark:border-slate-800 dark:bg-[#0c1220]">
            <div className="mb-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t.subtotal}</span>
                <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-200">
                  {formatCurrency(subtotal, currency)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t.shipping}</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {shipping.mode === 'gov'
                    ? meetsFreeThreshold
                      ? t.freeShipThresholdMet
                      : formatCurrency(shipFee, currency)
                    : t.freeShip}
                </span>
              </div>
              {shipping.mode === 'gov' && freeThreshold > 0 && !meetsFreeThreshold && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.freeShipThresholdHint} {formatCurrency(freeThreshold, currency)}
                </p>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                <span>{t.total}</span>
                <span className="font-mono text-base tabular-nums accent-text">
                  {formatCurrency(totalDue, currency)}
                </span>
              </div>
            </div>

            {step === 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="h-12 w-full btn-radius bg-slate-900 text-sm font-semibold text-white hover:opacity-90 dark:bg-white dark:text-slate-900 transition-opacity cursor-pointer"
              >
                {t.nextPay}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !enabledMethods.length}
                onClick={handleConfirm}
                className="h-12 w-full btn-radius accent-bg text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
              >
                {t.checkout}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
