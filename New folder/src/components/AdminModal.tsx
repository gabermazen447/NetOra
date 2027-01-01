import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderTree,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Minus,
  Package,
  Palette,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Star,
  Store,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AccentColor,
  AnnStyle,
  Category,
  Merchant,
  OrderStatus,
  Product,
  RadiusStyle,
  SellerOption,
  StoreState,
} from '../types/store';
import { BrandLogo } from './BrandLogo';
import { EG_GOVS, createDefaultState, mergeState } from '../data/defaults';
import { getTxt } from '../data/translations';
import {
  formatCurrency,
  isRefurbishedProduct,
  normalizeWaPhone,
  readFileAsDataUrl,
  verifyAdminPasscode,
} from '../lib/utils';

type AdminSection =
  | 'overview'
  | 'products'
  | 'orders'
  | 'categories'
  | 'merchants'
  | 'content'
  | 'appearance'
  | 'payments'
  | 'backup';

interface AdminModalProps {
  open: boolean;
  authed: boolean;
  state: StoreState;
  onAuthSuccess: () => void;
  onLock: () => void;
  onClose: () => void;
  onUpdateState: (updater: (prev: StoreState) => StoreState, syncRemote?: boolean) => void;
  onPreviewSplash: () => void;
  onNotify: (msg: string) => void;
}

const ACCENT_PRESETS: Array<{ id: AccentColor; label: string; swatch: string }> = [
  { id: 'sky', label: 'Sky', swatch: '#0284c7' },
  { id: 'indigo', label: 'Indigo', swatch: '#4f46e5' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'slate', label: 'Slate', swatch: '#0f172a' },
  { id: 'amber', label: 'Amber', swatch: '#d97706' },
];

export function AdminModal({
  open,
  authed,
  state,
  onAuthSuccess,
  onLock,
  onClose,
  onUpdateState,
  onPreviewSplash,
  onNotify,
}: AdminModalProps) {
  const t = getTxt(state.lang);
  const currency = state.lang === 'ar' ? state.store.currencyAr : state.store.currencyEn;

  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [section, setSection] = useState<AdminSection>('overview');

  // Products management state
  const [prodSearch, setProdSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState(state.cats[0]?.id || 'switches');
  const [pSub, setPSub] = useState(state.cats[0]?.subs[0]?.[0] || '');
  const [pPrice, setPPrice] = useState('');
  const [pOldPrice, setPOldPrice] = useState('');
  const [pStock, setPStock] = useState('5');
  const [pCond, setPCond] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pIsRefurbished, setPIsRefurbished] = useState(false);
  const [pSellers, setPSellers] = useState<SellerOption[]>([]);
  const [sName, setSName] = useState('');
  const [sPrice, setSPrice] = useState('');
  const [sStock, setSStock] = useState('1');
  const [sCond, setSCond] = useState('');
  const [sCity, setSCity] = useState('');
  const [pImgs, setPImgs] = useState<string[]>(['', '', '', '']);

  // Orders filter
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');

  // Categories drafts
  const [newCatAr, setNewCatAr] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [newSubArDrafts, setNewSubArDrafts] = useState<Record<number, string>>({});
  const [newSubEnDrafts, setNewSubEnDrafts] = useState<Record<number, string>>({});

  // Global Merchants manager drafts
  const [editingMerchantId, setEditingMerchantId] = useState<string | null>(null);
  const [mName, setMName] = useState('');
  const [mCity, setMCity] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mCond, setMCond] = useState('');
  const [mDefPrice, setMDefPrice] = useState('');
  const [mDefStock, setMDefStock] = useState('3');
  const [mAutoAttach, setMAutoAttach] = useState(true);

  // Backup JSON text
  const [jsonText, setJsonText] = useState('');
  // Bulk shipping rate helper
  const [uniformRate, setUniformRate] = useState('');

  useEffect(() => {
    if (section === 'backup' && open && authed) {
      setJsonText(JSON.stringify(state, null, 2));
    }
  }, [section, open, authed, state]);

  useEffect(() => {
    if (!open) {
      setPassInput('');
      setPassError('');
    }
  }, [open]);

  if (!open) return null;

  const resetProductForm = () => {
    setEditingId(null);
    setPName('');
    const firstCat = state.cats[0];
    setPCat(firstCat?.id || 'switches');
    setPSub(firstCat?.subs[0]?.[0] || '');
    setPPrice('');
    setPOldPrice('');
    setPStock('5');
    setPCond('');
    setPDesc('');
    setPFeatured(false);
    setPIsRefurbished(false);
    setPSellers([]);
    setSName('');
    setSPrice('');
    setSStock('1');
    setSCond('');
    setSCity('');
    setPImgs(['', '', '', '']);
  };

  const loadProductToEdit = (p: Product) => {
    setSection('products');
    setEditingId(p.id);
    setPName(p.name);
    setPCat(p.cat);
    setPSub(p.sub);
    setPPrice(String(p.price));
    setPOldPrice(p.oldPrice ? String(p.oldPrice) : '');
    setPStock(String(p.stock));
    setPCond(p.condition || '');
    setPDesc(p.description || '');
    setPFeatured(Boolean(p.featured));
    setPIsRefurbished(Boolean(p.isRefurbished));
    setPSellers(p.sellers ? p.sellers.map((s) => ({ ...s })) : []);
    setSName('');
    setSPrice('');
    setSStock('1');
    setSCond('');
    setSCity('');
    const padded = [...(p.images || [])];
    while (padded.length < 4) padded.push('');
    setPImgs(padded.slice(0, 4));
  };

  // Passcode gate
  if (!authed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.auth}
          className="w-full max-w-sm card-radius border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.auth}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center btn-radius text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await verifyAdminPasscode(passInput);
              if (ok) {
                setPassError('');
                setPassInput('');
                onAuthSuccess();
              } else {
                setPassError(t.err);
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              placeholder={t.passPlaceholder}
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              className="h-11 w-full btn-radius border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {passError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{passError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-11 flex-1 btn-radius accent-bg text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.ok}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 btn-radius border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const totalUnits = state.products.reduce((s, p) => s + Number(p.stock || 0), 0);
  const inventoryVal = state.products.reduce(
    (s, p) => s + Number(p.price || 0) * Number(p.stock || 0),
    0
  );
  const pendingOrdersCount = state.orders.filter((o) => o.status === 'pending').length;
  const confirmedRevenue = state.orders
    .filter((o) => o.status === 'sold')
    .reduce((s, o) => s + Number(o.total || 0), 0);
  const lowStockProducts = state.products.filter((p) => Number(p.stock || 0) <= 2);

  const activeCatObj = state.cats.find((c) => c.id === pCat) || state.cats[0];
  const filteredAdminProducts = state.products.filter((p) => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.condition || ''} ${p.sub}`.toLowerCase().includes(q);
  });

  const filteredOrders = state.orders.filter((o) =>
    orderFilter === 'all' ? true : o.status === orderFilter
  );

  const navItems: Array<{
    key: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { key: 'overview', label: t.navOverview, icon: LayoutDashboard },
    { key: 'products', label: t.navProducts, icon: Package, badge: state.products.length },
    { key: 'orders', label: t.navOrders, icon: ShoppingCart, badge: pendingOrdersCount || undefined },
    { key: 'merchants', label: t.navMerchants, icon: Store, badge: state.merchants.length },
    { key: 'categories', label: t.navCategories, icon: FolderTree },
    { key: 'content', label: t.navContent, icon: FileText },
    { key: 'appearance', label: t.navAppearance, icon: Palette },
    { key: 'payments', label: t.navPayments, icon: Wallet },
    { key: 'backup', label: t.navBackup, icon: Database },
  ];

  const handleSaveProduct = () => {
    const trimmed = pName.trim();
    if (!trimmed) return;
    const cleanSellers = pIsRefurbished
      ? pSellers
          .filter((s) => s.name.trim())
          .map((s) => ({
            ...s,
            name: s.name.trim(),
            price: Math.max(0, Number(s.price) || 0),
            stock: Math.max(0, Number(s.stock) || 0),
            condition: s.condition?.trim() || undefined,
            city: s.city?.trim() || undefined,
          }))
      : [];
    const sellerStockSum = cleanSellers.reduce((acc, s) => acc + s.stock, 0);
    const sellerPrices = cleanSellers.map((s) => s.price).filter((v) => v > 0);
    const computedPrice =
      cleanSellers.length && sellerPrices.length
        ? Math.min(...sellerPrices)
        : Math.max(0, Number(pPrice) || 0);
    const computedStock = cleanSellers.length
      ? sellerStockSum
      : Math.max(0, Number(pStock) || 0);

    const payload = {
      name: trimmed,
      cat: pCat,
      sub: pSub,
      price: computedPrice,
      oldPrice: Math.max(0, Number(pOldPrice) || 0),
      stock: computedStock,
      condition: pCond.trim(),
      description: pDesc.trim(),
      featured: pFeatured,
      isRefurbished: pIsRefurbished || undefined,
      sellers: pIsRefurbished ? cleanSellers : undefined,
      images: [...pImgs],
    };
    onUpdateState((prev) => {
      if (editingId) {
        return {
          ...prev,
          products: prev.products.map((p) => (p.id === editingId ? { ...p, ...payload } : p)),
        };
      }
      return {
        ...prev,
        products: [{ id: `p_${Date.now()}`, ...payload }, ...prev.products],
      };
    }, true);
    resetProductForm();
    onNotify(t.savedOk);
  };

  const moveCategory = (index: number, delta: -1 | 1) => {
    onUpdateState((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.cats.length) return prev;
      const next = [...prev.cats];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, cats: next };
    }, true);
  };

  const inputCls =
    'h-10 w-full btn-radius border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  const cardCls =
    'card-radius border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 sm:p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.admin}
        className="flex h-[94vh] w-full max-w-7xl overflow-hidden card-radius border border-slate-200 bg-slate-50 shadow-2xl dark:border-slate-800 dark:bg-[#0b101b]"
      >
        {/* Desktop Side Navigation Panel */}
        <aside className="hidden md:flex w-60 shrink-0 flex-col border-e border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <BrandLogo size="sm" />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t.admin}</p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {navItems.map(({ key, label, icon: Icon, badge }) => {
              const active = section === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSection(key)}
                  className={`flex w-full items-center justify-between btn-radius px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${
                    active
                      ? 'accent-soft-bg font-semibold'
                      : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {badge !== undefined && badge > 0 && (
                    <span className="font-mono text-[11px] font-semibold tabular-nums opacity-75">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-3 dark:border-slate-800">
            <button
              type="button"
              onClick={onLock}
              className="flex h-10 w-full items-center justify-center gap-2 btn-radius border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.lock}</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar inside Admin */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {navItems.find((n) => n.key === section)?.label}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLock}
                className="inline-flex h-9 items-center gap-1.5 btn-radius border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 md:hidden cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{t.lock}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center btn-radius text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Mobile Section Tabs */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 no-scrollbar dark:border-slate-800 dark:bg-[#111827] md:hidden">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 btn-radius px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  section === key
                    ? 'accent-bg'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Section Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {/* 1. OVERVIEW */}
            {section === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className={cardCls}>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalProds}</p>
                    <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {state.products.length}
                    </p>
                  </div>
                  <div className={cardCls}>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalStock}</p>
                    <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {totalUnits}
                    </p>
                  </div>
                  <div className={cardCls}>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.pendingOrders}</p>
                    <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                      {pendingOrdersCount}
                    </p>
                  </div>
                  <div className={cardCls}>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.confirmedRev}</p>
                    <p className="mt-1 font-mono text-xl font-bold tabular-nums accent-text truncate">
                      {formatCurrency(confirmedRevenue, currency)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {/* Low stock alerts */}
                  <div className={cardCls}>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span>{t.lowStockTitle}</span>
                      </h3>
                      <span className="font-mono text-xs tabular-nums text-slate-500">
                        {lowStockProducts.length}
                      </span>
                    </div>
                    {lowStockProducts.length ? (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {lowStockProducts.map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-2 py-2.5">
                            <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                              {p.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => loadProductToEdit(p)}
                              className="shrink-0 font-mono text-xs font-semibold tabular-nums text-amber-700 hover:underline dark:text-amber-400 cursor-pointer"
                            >
                              {p.stock} {t.pieces}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        ✓
                      </p>
                    )}
                    <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <span>{t.inventoryVal}</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(inventoryVal, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Recent Orders */}
                  <div className={cardCls}>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.recentOrdersTitle}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSection('orders')}
                        className="text-xs font-semibold accent-text hover:opacity-80 cursor-pointer"
                      >
                        {t.navOrders}
                      </button>
                    </div>
                    {state.orders.length ? (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {state.orders.slice(0, 5).map((o, idx) => (
                          <div key={o.orderCode || idx} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                            <div className="min-w-0">
                              <span className="font-mono font-bold text-slate-900 dark:text-white">
                                {o.orderCode}
                              </span>
                              <span className="mx-2 text-slate-400">·</span>
                              <span className="text-slate-600 dark:text-slate-300 truncate">
                                {o.address?.name}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                              {formatCurrency(o.total || 0, currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        {t.ordersEmpty}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCTS */}
            {section === 'products' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className={cardCls}>
                    <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
                      {editingId ? t.editProd : t.addProd}
                    </h3>
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder={t.name}
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        className={inputCls}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <select
                          value={pCat}
                          onChange={(e) => {
                            const cid = e.target.value;
                            setPCat(cid);
                            const c = state.cats.find((x) => x.id === cid);
                            setPSub(c?.subs[0]?.[0] || '');
                          }}
                          className={inputCls}
                        >
                          {state.cats.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c[state.lang]}
                            </option>
                          ))}
                        </select>
                        <select
                          value={pSub}
                          onChange={(e) => setPSub(e.target.value)}
                          className={inputCls}
                        >
                          {(activeCatObj?.subs || []).length ? (
                            activeCatObj.subs.map((s) => (
                              <option key={s[0]} value={s[0]}>
                                {s[state.lang === 'ar' ? 0 : 1]}
                              </option>
                            ))
                          ) : (
                            <option value="">—</option>
                          )}
                        </select>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        <input
                          type="number"
                          placeholder={t.price}
                          value={pPrice}
                          onChange={(e) => setPPrice(e.target.value)}
                          className={`${inputCls} font-mono tabular-nums`}
                        />
                        <input
                          type="number"
                          placeholder={t.oldPrice}
                          value={pOldPrice}
                          onChange={(e) => setPOldPrice(e.target.value)}
                          className={`${inputCls} font-mono tabular-nums`}
                        />
                        <input
                          type="number"
                          placeholder={t.stock}
                          value={pStock}
                          onChange={(e) => setPStock(e.target.value)}
                          className={`${inputCls} font-mono tabular-nums`}
                        />
                      </div>

                      <input
                        type="text"
                        placeholder={t.condLabel}
                        value={pCond}
                        onChange={(e) => setPCond(e.target.value)}
                        className={inputCls}
                      />

                      <textarea
                        rows={2}
                        placeholder={t.descLabel}
                        value={pDesc}
                        onChange={(e) => setPDesc(e.target.value)}
                        className="w-full btn-radius border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />

                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={pFeatured}
                          onChange={(e) => setPFeatured(e.target.checked)}
                          className="h-4 w-4 accent-[var(--netora-accent)]"
                        />
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        <span>{t.featuredLbl}</span>
                      </label>

                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={pIsRefurbished}
                          onChange={(e) => setPIsRefurbished(e.target.checked)}
                          className="h-4 w-4 accent-[var(--netora-accent)]"
                        />
                        <span>{t.isRefurbishedLbl}</span>
                      </label>

                      {pIsRefurbished && (
                        <div className="space-y-2.5 btn-radius border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {t.sellersSectionTitle}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSection('merchants')}
                              className="text-[11px] font-semibold accent-text hover:underline cursor-pointer"
                            >
                              {t.navMerchants}
                            </button>
                          </div>

                          {/* Quick-pick from global Merchants directory */}
                          {state.merchants.filter(
                            (m) => m.active !== false && !pSellers.some((s) => s.id === m.id)
                          ).length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {t.quickPickMerchants}
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {state.merchants
                                  .filter(
                                    (m) =>
                                      m.active !== false && !pSellers.some((s) => s.id === m.id)
                                  )
                                  .map((m) => (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() =>
                                        setPSellers((prev) => [
                                          ...prev,
                                          {
                                            id: m.id,
                                            name: m.name,
                                            price: Math.max(
                                              0,
                                              Number(m.defaultPrice) || Number(pPrice) || 0
                                            ),
                                            stock: Math.max(0, Number(m.defaultStock) || 2),
                                            city: m.city || undefined,
                                            condition: m.defaultCondition || undefined,
                                          },
                                        ])
                                      }
                                      className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-[11px] font-medium text-slate-700 hover:border-[var(--netora-accent)] hover:text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 cursor-pointer"
                                    >
                                      <Plus className="h-3 w-3 accent-text" />
                                      <span>{m.name}</span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          )}

                          {pSellers.length > 0 && (
                            <div className="space-y-2">
                              {pSellers.map((seller, idx) => (
                                <div
                                  key={seller.id}
                                  className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                      {seller.name}
                                    </p>
                                    {(seller.city || seller.condition) && (
                                      <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                                        {[seller.city, seller.condition].filter(Boolean).join(' · ')}
                                      </p>
                                    )}
                                  </div>
                                  <input
                                    type="number"
                                    min={0}
                                    value={seller.price}
                                    onChange={(e) => {
                                      const v = Math.max(0, Number(e.target.value) || 0);
                                      setPSellers((prev) =>
                                        prev.map((x, i) => (i === idx ? { ...x, price: v } : x))
                                      );
                                    }}
                                    aria-label={t.price}
                                    className="h-7 w-20 rounded border border-slate-200 bg-slate-50 px-1.5 font-mono text-[11px] tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    value={seller.stock}
                                    onChange={(e) => {
                                      const v = Math.max(0, Number(e.target.value) || 0);
                                      setPSellers((prev) =>
                                        prev.map((x, i) => (i === idx ? { ...x, stock: v } : x))
                                      );
                                    }}
                                    aria-label={t.stock}
                                    className="h-7 w-14 rounded border border-slate-200 bg-slate-50 px-1.5 font-mono text-[11px] tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPSellers((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                    aria-label={t.rm}
                                    className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                            <input
                              type="text"
                              placeholder={t.sellerNamePlaceholder}
                              value={sName}
                              onChange={(e) => setSName(e.target.value)}
                              className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="number"
                                min={0}
                                placeholder={t.price}
                                value={sPrice}
                                onChange={(e) => setSPrice(e.target.value)}
                                className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 font-mono text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                              />
                              <input
                                type="number"
                                min={0}
                                placeholder={t.stock}
                                value={sStock}
                                onChange={(e) => setSStock(e.target.value)}
                                className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 font-mono text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder={t.sellerCityPlaceholder}
                                value={sCity}
                                onChange={(e) => setSCity(e.target.value)}
                                className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                              />
                              <input
                                type="text"
                                placeholder={t.sellerCondPlaceholder}
                                value={sCond}
                                onChange={(e) => setSCond(e.target.value)}
                                className="h-9 w-full btn-radius border border-slate-300 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const name = sName.trim();
                                if (!name) return;
                                setPSellers((prev) => [
                                  ...prev,
                                  {
                                    id: `s_${Date.now()}`,
                                    name,
                                    price: Math.max(0, Number(sPrice) || Number(pPrice) || 0),
                                    stock: Math.max(0, Number(sStock) || 0),
                                    city: sCity.trim() || undefined,
                                    condition: sCond.trim() || undefined,
                                  },
                                ]);
                                setSName('');
                                setSPrice('');
                                setSStock('1');
                                setSCond('');
                                setSCity('');
                              }}
                              className="inline-flex h-8 w-full items-center justify-center gap-1.5 btn-radius border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>{t.addSellerBtn}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="flex h-12 items-center justify-between gap-2 btn-radius border border-dashed border-slate-300 bg-slate-50 px-3 text-xs dark:border-slate-700 dark:bg-slate-900/60"
                          >
                            <label className="flex flex-1 cursor-pointer items-center gap-2 truncate text-slate-600 dark:text-slate-300">
                              <Upload className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {t.imgN} {i + 1} {pImgs[i] ? '✓' : ''}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const url = await readFileAsDataUrl(f);
                                  if (!url) return;
                                  setPImgs((prev) => {
                                    const next = [...prev];
                                    next[i] = url;
                                    return next;
                                  });
                                }}
                              />
                            </label>
                            {pImgs[i] && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPImgs((prev) => {
                                    const next = [...prev];
                                    next[i] = '';
                                    return next;
                                  })
                                }
                                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                aria-label={t.removeImg}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleSaveProduct}
                          className="h-11 flex-1 btn-radius accent-bg text-sm font-semibold transition-colors cursor-pointer"
                        >
                          {editingId ? t.update : t.save}
                        </button>
                        {editingId && (
                          <button
                            type="button"
                            onClick={resetProductForm}
                            className="h-11 btn-radius border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 lg:col-span-7">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      placeholder={t.searchProductsAdmin}
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      className={`${inputCls} ps-9`}
                    />
                  </div>

                  <div className="space-y-2.5">
                    {filteredAdminProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 card-radius border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#111827]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {p.featured && (
                              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {p.name}
                            </p>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatCurrency(p.price, currency)}
                            {p.condition ? ` · ${p.condition}` : ''}
                            {isRefurbishedProduct(p) && p.sellers?.length
                              ? ` · ${p.sellers.length} ${t.sellerLabel}`
                              : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {/* Quick inline stock stepper */}
                          <div className="inline-flex items-center btn-radius border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateState(
                                  (prev) => ({
                                    ...prev,
                                    products: prev.products.map((x) =>
                                      x.id === p.id ? { ...x, stock: Math.max(0, x.stock - 1) } : x
                                    ),
                                  }),
                                  true
                                )
                              }
                              className="flex h-8 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateState(
                                  (prev) => ({
                                    ...prev,
                                    products: prev.products.map((x) =>
                                      x.id === p.id ? { ...x, stock: x.stock + 1 } : x
                                    ),
                                  }),
                                  true
                                )
                              }
                              className="flex h-8 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => loadProductToEdit(p)}
                            className="flex h-8 w-8 items-center justify-center btn-radius border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            title={t.edit}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const copy: Product = {
                                ...structuredClone(p),
                                id: `p_${Date.now()}`,
                                name: `${p.name} (Copy)`,
                              };
                              onUpdateState(
                                (prev) => ({ ...prev, products: [copy, ...prev.products] }),
                                true
                              );
                              onNotify(t.savedOk);
                            }}
                            className="flex h-8 w-8 items-center justify-center btn-radius border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            title={t.duplicate}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateState(
                                (prev) => ({
                                  ...prev,
                                  products: prev.products.filter((x) => x.id !== p.id),
                                }),
                                true
                              );
                              if (editingId === p.id) resetProductForm();
                            }}
                            className="flex h-8 w-8 items-center justify-center btn-radius border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer"
                            title={t.rm}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. ORDERS */}
            {section === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'pending', 'sold', 'refunded'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`h-9 btn-radius px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                        orderFilter === status
                          ? 'accent-bg'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
                      }`}
                    >
                      {status === 'all'
                        ? t.all
                        : status === 'pending'
                          ? t.pending
                          : status === 'sold'
                            ? t.sold
                            : t.refunded}
                    </button>
                  ))}
                </div>

                {filteredOrders.length ? (
                  filteredOrders.map((order) => {
                    const realIdx = state.orders.findIndex((o) => o.orderCode === order.orderCode);
                    const waPhone = normalizeWaPhone(order.address?.phone || '');
                    return (
                      <div key={order.orderCode} className={cardCls}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                              {order.orderCode}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {order.at}
                            </span>
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              order.status === 'sold'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : order.status === 'refunded'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {order.status === 'sold'
                              ? t.sold
                              : order.status === 'refunded'
                                ? t.refunded
                                : t.pending}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span>
                            {order.address?.name} · <span dir="ltr">{order.address?.phone}</span> ·{' '}
                            {order.address?.area} — {order.address?.details}
                          </span>
                          <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatCurrency(order.total || 0, currency)}
                          </span>
                        </div>

                        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          {order.items
                            ?.map(
                              (i) => `${i.name} ×${i.qty}${i.sellerName ? ` (${i.sellerName})` : ''}`
                            )
                            .join(' · ')}
                          {order.payRef ? ` · Ref: ${order.payRef}` : ''}
                        </div>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                          {order.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateState((prev) => ({
                                    ...prev,
                                    orders: prev.orders.map((o, i) =>
                                      i === realIdx ? { ...o, status: 'sold' } : o
                                    ),
                                  }));
                                  onNotify(t.savedOk);
                                }}
                                className="h-9 btn-radius bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                              >
                                {t.confirmSale}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateState((prev) => {
                                    const nextProducts = prev.products.map((p) => {
                                      const matching = (order.items || []).filter(
                                        (item) => item.pid === p.id
                                      );
                                      if (!matching.length) return p;
                                      const totalReturn = matching.reduce(
                                        (sum, item) => sum + item.qty,
                                        0
                                      );
                                      const nextSellers = p.sellers?.map((seller) => {
                                        const sellerReturn = matching
                                          .filter((item) => item.sellerId === seller.id)
                                          .reduce((sum, item) => sum + item.qty, 0);
                                        return sellerReturn
                                          ? { ...seller, stock: seller.stock + sellerReturn }
                                          : seller;
                                      });
                                      return {
                                        ...p,
                                        stock: p.stock + totalReturn,
                                        ...(nextSellers ? { sellers: nextSellers } : {}),
                                      };
                                    });
                                    const nextOrders = prev.orders.map((o, i) =>
                                      i === realIdx ? { ...o, status: 'refunded' as const } : o
                                    );
                                    return { ...prev, products: nextProducts, orders: nextOrders };
                                  }, true);
                                  onNotify(t.savedOk);
                                }}
                                className="h-9 btn-radius border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                              >
                                {t.refund}
                              </button>
                            </>
                          )}
                          <a
                            href={`https://wa.me/${waPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 btn-radius border border-emerald-600/30 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>{t.messageCustomer}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateState((prev) => ({
                                ...prev,
                                orders: prev.orders.filter((o) => o.orderCode !== order.orderCode),
                              }));
                            }}
                            className="h-9 btn-radius border border-slate-200 px-3 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 cursor-pointer ms-auto"
                          >
                            {t.deleteOrder}
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className={`${cardCls} py-12 text-center text-sm text-slate-500`}>
                    {state.orders.length ? t.noOrdersFilter : t.ordersEmpty}
                  </div>
                )}
              </div>
            )}

            {/* 4. CATEGORIES */}
            {section === 'categories' && (
              <div className="mx-auto max-w-3xl space-y-5">
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.addCatBtn}
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder={t.newCatAr}
                      value={newCatAr}
                      onChange={(e) => setNewCatAr(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.newCatEn}
                      value={newCatEn}
                      onChange={(e) => setNewCatEn(e.target.value)}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const ar = newCatAr.trim();
                        if (!ar) return;
                        const en = newCatEn.trim() || ar;
                        onUpdateState(
                          (prev) => ({
                            ...prev,
                            cats: [
                              ...prev.cats,
                              { id: `cat_${Date.now()}`, ar, en, visible: true, subs: [] },
                            ],
                          }),
                          true
                        );
                        setNewCatAr('');
                        setNewCatEn('');
                        onNotify(t.savedOk);
                      }}
                      className="inline-flex h-10 items-center justify-center gap-1.5 btn-radius accent-bg text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t.addCatBtn}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {state.cats.map((cat: Category, idx: number) => (
                    <div key={cat.id} className={cardCls}>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={cat.ar}
                          onChange={(e) =>
                            onUpdateState((prev) => ({
                              ...prev,
                              cats: prev.cats.map((c, i) =>
                                i === idx ? { ...c, ar: e.target.value } : c
                              ),
                            }))
                          }
                          className={`${inputCls} flex-1 min-w-[130px]`}
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={cat.en}
                          onChange={(e) =>
                            onUpdateState((prev) => ({
                              ...prev,
                              cats: prev.cats.map((c, i) =>
                                i === idx ? { ...c, en: e.target.value } : c
                              ),
                            }))
                          }
                          className={`${inputCls} flex-1 min-w-[130px]`}
                        />

                        <button
                          type="button"
                          onClick={() => moveCategory(idx, -1)}
                          disabled={idx === 0}
                          aria-label={t.moveUp}
                          className="flex h-10 w-9 items-center justify-center btn-radius border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCategory(idx, 1)}
                          disabled={idx === state.cats.length - 1}
                          aria-label={t.moveDown}
                          className="flex h-10 w-9 items-center justify-center btn-radius border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                cats: prev.cats.map((c, i) =>
                                  i === idx ? { ...c, visible: c.visible === false } : c
                                ),
                              }),
                              true
                            )
                          }
                          className="inline-flex h-10 items-center gap-1.5 btn-radius border border-slate-200 px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          {cat.visible !== false ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          )}
                          <span>{cat.visible !== false ? t.visibleLbl : t.hiddenLbl}</span>
                        </button>
                        <button
                          type="button"
                          disabled={state.cats.length <= 1}
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                cats: prev.cats.filter((c) => c.id !== cat.id),
                              }),
                              true
                            )
                          }
                          className="flex h-10 w-9 items-center justify-center btn-radius border border-slate-200 text-rose-600 hover:bg-rose-50 disabled:opacity-30 dark:border-slate-700 dark:text-rose-400 cursor-pointer"
                          aria-label={t.rm}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Subcategories list with remove */}
                      {cat.subs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {cat.subs.map((sub, subIdx) => (
                            <span
                              key={sub[0] + subIdx}
                              className="inline-flex items-center gap-1.5 btn-radius bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <span>{sub[state.lang === 'ar' ? 0 : 1]}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateState(
                                    (prev) => ({
                                      ...prev,
                                      cats: prev.cats.map((c, i) =>
                                        i === idx
                                          ? { ...c, subs: c.subs.filter((_, si) => si !== subIdx) }
                                          : c
                                      ),
                                    }),
                                    true
                                  )
                                }
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                aria-label={t.rm}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Add Subcategory */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <input
                          type="text"
                          placeholder={`${t.addSubPlaceholder} (عربي)`}
                          value={newSubArDrafts[idx] || ''}
                          onChange={(e) =>
                            setNewSubArDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          className="h-9 flex-1 min-w-[120px] btn-radius border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          placeholder={`${t.addSubPlaceholder} (EN)`}
                          value={newSubEnDrafts[idx] || ''}
                          onChange={(e) =>
                            setNewSubEnDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          className="h-9 flex-1 min-w-[120px] btn-radius border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const ar = (newSubArDrafts[idx] || '').trim();
                            if (!ar) return;
                            const en = (newSubEnDrafts[idx] || '').trim() || ar;
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                cats: prev.cats.map((c, i) =>
                                  i === idx ? { ...c, subs: [...c.subs, [ar, en]] } : c
                                ),
                              }),
                              true
                            );
                            setNewSubArDrafts((prev) => ({ ...prev, [idx]: '' }));
                            setNewSubEnDrafts((prev) => ({ ...prev, [idx]: '' }));
                          }}
                          className="inline-flex h-9 items-center gap-1 btn-radius border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.addSubBtn}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateState((prev) => prev, true);
                      onNotify(t.savedOk);
                    }}
                    className="h-10 btn-radius accent-bg px-6 text-xs font-semibold cursor-pointer"
                  >
                    {t.save}
                  </button>
                </div>
              </div>
            )}

            {/* 4B. MERCHANTS DIRECTORY (Global Sellers for Refurbished APs) */}
            {section === 'merchants' && (() => {
              const resetMerchantForm = () => {
                setEditingMerchantId(null);
                setMName('');
                setMCity('');
                setMPhone('');
                setMCond('');
                setMDefPrice('');
                setMDefStock('3');
                setMAutoAttach(true);
              };

              const attachMerchantToRefurbished = (
                products: Product[],
                merchant: Merchant
              ): Product[] =>
                products.map((p) => {
                  if (!isRefurbishedProduct(p)) return p;
                  const existing = Array.isArray(p.sellers) ? [...p.sellers] : [];
                  const idx = existing.findIndex((s) => s.id === merchant.id);
                  const entry: SellerOption = {
                    id: merchant.id,
                    name: merchant.name,
                    price:
                      merchant.defaultPrice && merchant.defaultPrice > 0
                        ? merchant.defaultPrice
                        : idx >= 0
                          ? existing[idx].price
                          : p.price,
                    stock:
                      idx >= 0
                        ? existing[idx].stock
                        : Math.max(0, Number(merchant.defaultStock) || 2),
                    city: merchant.city || undefined,
                    condition: merchant.defaultCondition || undefined,
                  };
                  const nextSellers =
                    idx >= 0
                      ? existing.map((s, i) => (i === idx ? entry : s))
                      : [...existing, entry];
                  const sumStock = nextSellers.reduce((acc, s) => acc + Number(s.stock || 0), 0);
                  const prices = nextSellers.map((s) => Number(s.price || 0)).filter((v) => v > 0);
                  return {
                    ...p,
                    isRefurbished: true,
                    sellers: nextSellers,
                    stock: sumStock,
                    price: prices.length ? Math.min(...prices) : p.price,
                  };
                });

              const handleSaveMerchant = () => {
                const name = mName.trim();
                if (!name) return;
                const merchant: Merchant = {
                  id: editingMerchantId || `m_${Date.now()}`,
                  name,
                  city: mCity.trim() || undefined,
                  phone: mPhone.trim() || undefined,
                  defaultCondition: mCond.trim() || undefined,
                  defaultPrice: Math.max(0, Number(mDefPrice) || 0),
                  defaultStock: Math.max(0, Number(mDefStock) || 0),
                  active: true,
                };

                onUpdateState((prev) => {
                  const nextMerchants = editingMerchantId
                    ? prev.merchants.map((m) =>
                        m.id === editingMerchantId ? { ...merchant, active: m.active } : m
                      )
                    : [merchant, ...prev.merchants];
                  const nextProducts =
                    mAutoAttach || editingMerchantId
                      ? attachMerchantToRefurbished(prev.products, {
                          ...merchant,
                          active:
                            prev.merchants.find((m) => m.id === editingMerchantId)?.active ?? true,
                        })
                      : prev.products;
                  return { ...prev, merchants: nextMerchants, products: nextProducts };
                }, true);

                resetMerchantForm();
                onNotify(t.savedOk);
              };

              return (
                <div className="mx-auto max-w-4xl space-y-5">
                  <div className={cardCls}>
                    <div className="mb-4">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {editingMerchantId ? t.editMerchantTitle : t.addMerchantTitle}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {t.merchantsSub}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder={t.sellerNamePlaceholder}
                          value={mName}
                          onChange={(e) => setMName(e.target.value)}
                          className={inputCls}
                        />
                        <input
                          type="text"
                          placeholder={t.sellerCityPlaceholder}
                          value={mCity}
                          onChange={(e) => setMCity(e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          type="tel"
                          dir="ltr"
                          placeholder={t.merchantPhonePlaceholder}
                          value={mPhone}
                          onChange={(e) => setMPhone(e.target.value)}
                          className={inputCls}
                        />
                        <input
                          type="text"
                          placeholder={t.sellerCondPlaceholder}
                          value={mCond}
                          onChange={(e) => setMCond(e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {t.merchantDefPriceLbl}
                          </label>
                          <input
                            type="number"
                            min={0}
                            placeholder="0"
                            value={mDefPrice}
                            onChange={(e) => setMDefPrice(e.target.value)}
                            className={`${inputCls} font-mono tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {t.merchantDefStockLbl}
                          </label>
                          <input
                            type="number"
                            min={0}
                            placeholder="3"
                            value={mDefStock}
                            onChange={(e) => setMDefStock(e.target.value)}
                            className={`${inputCls} font-mono tabular-nums`}
                          />
                        </div>
                      </div>

                      {!editingMerchantId && (
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={mAutoAttach}
                            onChange={(e) => setMAutoAttach(e.target.checked)}
                            className="h-4 w-4 accent-[var(--netora-accent)]"
                          />
                          <span>{t.autoAttachRefurbLbl}</span>
                        </label>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleSaveMerchant}
                          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 btn-radius accent-bg text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>{editingMerchantId ? t.save : t.addMerchantTitle}</span>
                        </button>
                        {editingMerchantId && (
                          <button
                            type="button"
                            onClick={resetMerchantForm}
                            className="h-10 btn-radius border border-slate-300 px-4 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Merchants List */}
                  <div className="space-y-3">
                    {state.merchants.length ? (
                      state.merchants.map((merchant) => (
                        <div
                          key={merchant.id}
                          className={`${cardCls} flex flex-wrap items-center justify-between gap-3 py-4`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <Store className="h-4 w-4 shrink-0 accent-text" />
                              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {merchant.name}
                              </p>
                              <span
                                className={`text-[11px] font-semibold ${
                                  merchant.active !== false
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {merchant.active !== false ? t.activeLbl : t.pausedLbl}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {[
                                merchant.city,
                                merchant.defaultCondition,
                                merchant.phone,
                              ]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateState(
                                  (prev) => ({
                                    ...prev,
                                    products: attachMerchantToRefurbished(prev.products, merchant),
                                  }),
                                  true
                                );
                                onNotify(t.appliedToRefurbToast);
                              }}
                              className="h-9 btn-radius border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                            >
                              {t.applyToAllRefurbBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateState(
                                  (prev) => ({
                                    ...prev,
                                    merchants: prev.merchants.map((m) =>
                                      m.id === merchant.id
                                        ? { ...m, active: m.active === false }
                                        : m
                                    ),
                                  }),
                                  true
                                )
                              }
                              className="inline-flex h-9 items-center gap-1 btn-radius border border-slate-200 px-2.5 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              {merchant.active !== false ? (
                                <Eye className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingMerchantId(merchant.id);
                                setMName(merchant.name);
                                setMCity(merchant.city || '');
                                setMPhone(merchant.phone || '');
                                setMCond(merchant.defaultCondition || '');
                                setMDefPrice(merchant.defaultPrice ? String(merchant.defaultPrice) : '');
                                setMDefStock(String(merchant.defaultStock ?? 3));
                              }}
                              className="flex h-9 w-9 items-center justify-center btn-radius border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                              aria-label={t.edit}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onUpdateState(
                                  (prev) => ({
                                    ...prev,
                                    merchants: prev.merchants.filter((m) => m.id !== merchant.id),
                                    products: prev.products.map((p) => {
                                      if (!p.sellers?.some((s) => s.id === merchant.id)) return p;
                                      const nextSellers = p.sellers.filter(
                                        (s) => s.id !== merchant.id
                                      );
                                      return {
                                        ...p,
                                        sellers: nextSellers,
                                        stock: nextSellers.length
                                          ? nextSellers.reduce((a, s) => a + s.stock, 0)
                                          : p.stock,
                                      };
                                    }),
                                  }),
                                  true
                                );
                                if (editingMerchantId === merchant.id) resetMerchantForm();
                                onNotify(t.savedOk);
                              }}
                              className="flex h-9 w-9 items-center justify-center btn-radius border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 cursor-pointer"
                              aria-label={t.rm}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className={`${cardCls} py-10 text-center text-xs text-slate-500`}>
                        {t.merchantsEmpty}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 5. CONTENT, HERO, TRUST, FOOTER & SPLASH */}
            {section === 'content' && (
              <div className="mx-auto max-w-3xl space-y-5">
                {/* Announcement Bar */}
                <div className={cardCls}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.annTitle}
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={state.announcement.enabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              announcement: { ...prev.announcement, enabled: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showAnn}
                    </label>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex gap-2">
                      {(['dark', 'accent', 'light'] as AnnStyle[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                announcement: { ...prev.announcement, style: st },
                              }),
                              true
                            )
                          }
                          className={`h-8 btn-radius border px-3 text-xs font-semibold capitalize cursor-pointer ${
                            state.announcement.style === st
                              ? 'accent-border accent-soft-bg'
                              : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={state.announcement.ar}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          announcement: { ...prev.announcement, ar: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={state.announcement.en}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          announcement: { ...prev.announcement, en: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Hero Banner */}
                <div className={cardCls}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.heroTitleSec}
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={state.hero.enabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              hero: { ...prev.hero, enabled: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showHero}
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder={t.kickerArLbl}
                      value={state.hero.kickerAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, kickerAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.kickerEnLbl}
                      value={state.hero.kickerEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, kickerEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      placeholder={t.titleArLbl}
                      value={state.hero.titleAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, titleAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.titleEnLbl}
                      value={state.hero.titleEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, titleEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      placeholder={t.subArLbl}
                      value={state.hero.subAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, subAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.subEnLbl}
                      value={state.hero.subEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, subEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      placeholder={t.ctaArLbl}
                      value={state.hero.ctaAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, ctaAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.ctaEnLbl}
                      value={state.hero.ctaEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, ctaEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 btn-radius border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t.uploadHeroImg}</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await readFileAsDataUrl(f);
                          if (!url) return;
                          onUpdateState(
                            (prev) => ({ ...prev, hero: { ...prev.hero, image: url } }),
                            true
                          );
                          onNotify(t.savedOk);
                        }}
                      />
                    </label>
                    {state.hero.image && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateState(
                            (prev) => ({ ...prev, hero: { ...prev.hero, image: '' } }),
                            true
                          )
                        }
                        className="h-10 btn-radius border border-slate-300 px-3.5 text-xs font-medium text-rose-600 dark:border-slate-700 dark:text-rose-400 cursor-pointer"
                      >
                        {t.clearHeroImg}
                      </button>
                    )}
                  </div>
                </div>

                {/* Trust Strip */}
                <div className={cardCls}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.trustSec}
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={state.trustStrip.enabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              trustStrip: { ...prev.trustStrip, enabled: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showTrust}
                    </label>
                  </div>
                  <div className="space-y-3">
                    {state.trustStrip.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50 sm:grid-cols-2"
                      >
                        <input
                          type="text"
                          value={item.titleAr}
                          onChange={(e) =>
                            onUpdateState((prev) => {
                              const next = [...prev.trustStrip.items] as StoreState['trustStrip']['items'];
                              next[idx] = { ...next[idx], titleAr: e.target.value };
                              return { ...prev, trustStrip: { ...prev.trustStrip, items: next } };
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={item.titleEn}
                          onChange={(e) =>
                            onUpdateState((prev) => {
                              const next = [...prev.trustStrip.items] as StoreState['trustStrip']['items'];
                              next[idx] = { ...next[idx], titleEn: e.target.value };
                              return { ...prev, trustStrip: { ...prev.trustStrip, items: next } };
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={item.subAr}
                          onChange={(e) =>
                            onUpdateState((prev) => {
                              const next = [...prev.trustStrip.items] as StoreState['trustStrip']['items'];
                              next[idx] = { ...next[idx], subAr: e.target.value };
                              return { ...prev, trustStrip: { ...prev.trustStrip, items: next } };
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={item.subEn}
                          onChange={(e) =>
                            onUpdateState((prev) => {
                              const next = [...prev.trustStrip.items] as StoreState['trustStrip']['items'];
                              next[idx] = { ...next[idx], subEn: e.target.value };
                              return { ...prev, trustStrip: { ...prev.trustStrip, items: next } };
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer & Stealth Control */}
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.footerSec}
                  </h3>
                  <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder={t.taglineAr}
                      value={state.footer.taglineAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, taglineAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.taglineEn}
                      value={state.footer.taglineEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, taglineEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 text-xs text-slate-700 dark:text-slate-300 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.footer.showPhones}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              footer: { ...prev.footer, showPhones: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showPhones}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.footer.showEmail}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              footer: { ...prev.footer, showEmail: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showEmail}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.footer.showWhatsAppBtn}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              footer: { ...prev.footer, showWhatsAppBtn: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showWaBtn}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        checked={state.footer.showAdminLink}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              footer: { ...prev.footer, showAdminLink: e.target.checked },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showAdminFooter}
                    </label>
                  </div>
                </div>

                {/* Splash Screen */}
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.splashSec}
                  </h3>
                  <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.splashEnabled}
                        onChange={(e) =>
                          onUpdateState((prev) => ({ ...prev, splashEnabled: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.showSplash}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.splashBlend}
                        onChange={(e) =>
                          onUpdateState((prev) => ({ ...prev, splashBlend: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      {t.blendSplash}
                    </label>
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 btn-radius border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{t.uploadGif}</span>
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await readFileAsDataUrl(f);
                            if (!url) return;
                            onUpdateState((prev) => ({ ...prev, splashMedia: url }));
                            onNotify(t.savedOk);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPreviewSplash();
                        }}
                        className="inline-flex h-10 items-center gap-1.5 btn-radius accent-bg px-4 text-xs font-semibold cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>{t.previewSplash}</span>
                      </button>
                      {state.splashMedia && (
                        <button
                          type="button"
                          onClick={() => onUpdateState((prev) => ({ ...prev, splashMedia: '' }))}
                          className="h-10 btn-radius border border-slate-300 px-3.5 text-xs font-medium text-rose-600 dark:border-slate-700 dark:text-rose-400 cursor-pointer"
                        >
                          {t.clearGif}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateState((prev) => prev, true);
                    onNotify(t.savedOk);
                  }}
                  className="h-11 btn-radius accent-bg px-6 text-sm font-semibold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            )}

            {/* 6. APPEARANCE & DESIGN */}
            {section === 'appearance' && (
              <div className="mx-auto max-w-3xl space-y-5">
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.defaultThemeTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['light', 'dark'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateState((prev) => ({ ...prev, theme: mode }))}
                        className={`h-11 btn-radius border text-sm font-semibold cursor-pointer ${
                          state.theme === mode
                            ? 'accent-border accent-soft-bg'
                            : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {mode === 'light' ? t.light : t.dark}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.accentTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = state.appearance.accent === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                appearance: { ...prev.appearance, accent: preset.id },
                              }),
                              true
                            )
                          }
                          className={`flex h-12 items-center justify-center gap-2 btn-radius border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-100 text-slate-900 dark:border-white dark:bg-slate-800 dark:text-white'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full shrink-0"
                            style={{ backgroundColor: preset.swatch }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className={cardCls}>
                    <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                      {t.radiusTitle}
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {(['sharp', 'balanced', 'soft'] as RadiusStyle[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                appearance: { ...prev.appearance, radius: r },
                              }),
                              true
                            )
                          }
                          className={`h-10 btn-radius border text-xs font-semibold cursor-pointer ${
                            state.appearance.radius === r
                              ? 'accent-border accent-soft-bg'
                              : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {r === 'sharp' ? t.radiusSharp : r === 'balanced' ? t.radiusBalanced : t.radiusSoft}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                      {t.gridColsTitle}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {([3, 4] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                appearance: { ...prev.appearance, gridCols: cols },
                              }),
                              true
                            )
                          }
                          className={`h-10 btn-radius border text-xs font-semibold cursor-pointer ${
                            state.appearance.gridCols === cols
                              ? 'accent-border accent-soft-bg'
                              : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {cols === 3 ? t.cols3 : t.cols4}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.cardOptionsTitle}
                  </h3>
                  <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    {(
                      [
                        ['sidebarDefaultOpen', t.optSidebarDefault],
                        ['showStockCount', t.optShowStock],
                        ['showDiscountBadge', t.optShowDiscount],
                        ['showQuickBuy', t.optShowQuickBuy],
                        ['showSearchInToolbar', t.optShowSearch],
                      ] as const
                    ).map(([field, label]) => (
                      <label key={field} className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={state.appearance[field]}
                          onChange={(e) =>
                            onUpdateState(
                              (prev) => ({
                                ...prev,
                                appearance: { ...prev.appearance, [field]: e.target.checked },
                              }),
                              true
                            )
                          }
                          className="h-4 w-4 accent-[var(--netora-accent)]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. STORE INFO, SHIPPING & PAYMENTS */}
            {section === 'payments' && (
              <div className="mx-auto max-w-3xl space-y-5">
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.storeSettings}
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder={t.storeName}
                      value={state.store.name}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, name: e.target.value },
                        }))
                      }
                      className={`${inputCls} sm:col-span-2`}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.waPhone}
                      value={state.store.whatsapp}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, whatsapp: e.target.value },
                        }))
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <input
                      type="email"
                      dir="ltr"
                      placeholder={t.email}
                      value={state.store.email}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, email: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      placeholder={t.currencyAr}
                      value={state.store.currencyAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, currencyAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.currencyEn}
                      value={state.store.currencyEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, currencyEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Payments */}
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.paymentsSec}
                  </h3>
                  <div className="mb-4 flex flex-wrap gap-5 text-sm text-slate-700 dark:text-slate-300">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.paymentSettings.codEnabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              paymentSettings: {
                                ...prev.paymentSettings,
                                codEnabled: e.target.checked,
                              },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      <span>{t.cod}</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.paymentSettings.instapayEnabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              paymentSettings: {
                                ...prev.paymentSettings,
                                instapayEnabled: e.target.checked,
                              },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      <span>{t.instapay}</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.paymentSettings.walletEnabled}
                        onChange={(e) =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              paymentSettings: {
                                ...prev.paymentSettings,
                                walletEnabled: e.target.checked,
                              },
                            }),
                            true
                          )
                        }
                        className="h-4 w-4 accent-[var(--netora-accent)]"
                      />
                      <span>{t.wallet}</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.instapayInfo}
                      value={state.store.instapay}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, instapay: e.target.value },
                        }))
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.walletInfo}
                      value={state.store.wallet}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          store: { ...prev.store, wallet: e.target.value },
                        }))
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <input
                      type="text"
                      placeholder={t.payNoteAr}
                      value={state.paymentSettings.noteAr}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          paymentSettings: { ...prev.paymentSettings, noteAr: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder={t.payNoteEn}
                      value={state.paymentSettings.noteEn}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          paymentSettings: { ...prev.paymentSettings, noteEn: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Shipping */}
                <div className={cardCls}>
                  <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    {t.shipSec}
                  </h3>
                  <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(['recipient', 'gov'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          onUpdateState(
                            (prev) => ({ ...prev, shipping: { ...prev.shipping, mode } }),
                            true
                          )
                        }
                        className={`h-10 btn-radius border px-3 text-xs font-semibold cursor-pointer ${
                          state.shipping.mode === mode
                            ? 'accent-border accent-soft-bg'
                            : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {mode === 'recipient' ? t.shipModeRecipient : t.shipModeGov}
                      </button>
                    ))}
                  </div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder={t.applyAllRates}
                      value={uniformRate}
                      onChange={(e) => setUniformRate(e.target.value)}
                      className={`${inputCls} h-9 max-w-[200px] font-mono tabular-nums`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number(uniformRate);
                        if (Number.isNaN(val) || val < 0) return;
                        const nextRates: Record<string, number> = {};
                        EG_GOVS.forEach((g) => {
                          nextRates[g.id] = val;
                        });
                        onUpdateState(
                          (prev) => ({
                            ...prev,
                            shipping: { ...prev.shipping, rates: nextRates },
                          }),
                          true
                        );
                        setUniformRate('');
                        onNotify(t.savedOk);
                      }}
                      className="h-9 btn-radius border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {t.apply}
                    </button>
                  </div>
                  <div className="grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto pe-1 sm:grid-cols-3 md:grid-cols-4">
                    {EG_GOVS.map((g) => (
                      <label key={g.id} className="space-y-1">
                        <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {g[state.lang]}
                        </span>
                        <input
                          type="number"
                          value={state.shipping.rates?.[g.id] ?? 0}
                          onChange={(e) =>
                            onUpdateState((prev) => ({
                              ...prev,
                              shipping: {
                                ...prev.shipping,
                                rates: {
                                  ...prev.shipping.rates,
                                  [g.id]: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                          className={`${inputCls} h-9 font-mono tabular-nums`}
                        />
                      </label>
                    ))}
                  </div>
                  <label className="mt-3 block space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.freeThresholdLbl} ({currency})
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={state.shipping.freeThreshold || 0}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          shipping: {
                            ...prev.shipping,
                            freeThreshold: Math.max(0, Number(e.target.value) || 0),
                          },
                        }))
                      }
                      className={`${inputCls} max-w-xs font-mono tabular-nums`}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateState(
                      (prev) => ({
                        ...prev,
                        store: {
                          ...prev.store,
                          name: prev.store.name.trim() || 'NETORA Store',
                          whatsapp: normalizeWaPhone(prev.store.whatsapp),
                        },
                      }),
                      true
                    );
                    onNotify(t.savedOk);
                  }}
                  className="h-11 btn-radius accent-bg px-6 text-sm font-semibold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            )}

            {/* 8. BACKUP */}
            {section === 'backup' && (
              <div className={`mx-auto max-w-3xl ${cardCls}`}>
                <div className="mb-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(state, null, 2)], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'netora-backup.json';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex h-10 items-center gap-2 btn-radius accent-bg px-4 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t.exportJson}</span>
                  </button>

                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 btn-radius border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.importFile}</span>
                    <input
                      type="file"
                      accept="application/json"
                      hidden
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const text = await file.text();
                          const parsed = JSON.parse(text);
                          if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.cats)) {
                            onUpdateState(() => mergeState(createDefaultState(), parsed), true);
                            onNotify(t.savedOk);
                          }
                        } catch {
                          // Invalid file
                        }
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(jsonText);
                        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.cats)) {
                          onUpdateState(() => mergeState(createDefaultState(), parsed), true);
                          onNotify(t.savedOk);
                        }
                      } catch {
                        // Invalid JSON
                      }
                    }}
                    className="inline-flex h-10 items-center gap-2 btn-radius border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <span>{t.importJson}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const def = createDefaultState();
                      onUpdateState(() => def, true);
                      setJsonText(JSON.stringify(def, null, 2));
                      onNotify(t.savedOk);
                    }}
                    className="inline-flex h-10 items-center gap-2 btn-radius border border-rose-200 px-4 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.resetDef}</span>
                  </button>
                </div>

                <textarea
                  rows={14}
                  dir="ltr"
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  className="w-full btn-radius border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
