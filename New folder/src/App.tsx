import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen, Search, SlidersHorizontal, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Order, PaymentMethod, SellerOption, SortOption, StoreState } from './types/store';
import { createDefaultState, loadLocalState, mergeState, saveLocalState } from './data/defaults';
import { getTxt } from './data/translations';
import {
  createRemoteOrder,
  fetchRemoteStore,
  fetchUserOrders,
  fetchUserProfile,
  pushRemoteStore,
  saveUserProfile,
  subscribeAuth,
} from './lib/firebase';
import { getProductSellers, getSubText, isRefurbishedProduct } from './lib/utils';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StoreSidebar } from './components/StoreSidebar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { RefurbishedOrderModal } from './components/RefurbishedOrderModal';
import { CartDrawer } from './components/CartDrawer';
import { AccountModal } from './components/AccountModal';
import { AdminModal } from './components/AdminModal';
import { ZoomLightbox } from './components/ZoomLightbox';
import { SplashOverlay } from './components/SplashOverlay';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

export default function App() {
  const [state, setState] = useState<StoreState>(() => loadLocalState());
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState<boolean>(
    () => loadLocalState().appearance.sidebarDefaultOpen
  );
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);

  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [selectedPid, setSelectedPid] = useState<string | null>(null);
  const [refurbModal, setRefurbModal] = useState<{ pid: string | null; mode: 'add' | 'buy' }>({
    pid: null,
    mode: 'add',
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [splashOpen, setSplashOpen] = useState(() => loadLocalState().splashEnabled);

  const [zoomState, setZoomState] = useState<{ open: boolean; images: string[]; index: number }>({
    open: false,
    images: [],
    index: 0,
  });

  const [user, setUser] = useState<User | null>(null);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const t = getTxt(state.lang);
  const currency = state.lang === 'ar' ? state.store.currencyAr : state.store.currencyEn;

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const updateState = useCallback(
    (updater: (prev: StoreState) => StoreState, syncRemote = false) => {
      setState((prev) => {
        const next = updater(prev);
        saveLocalState(next);
        if (syncRemote) {
          void pushRemoteStore(next);
        }
        return next;
      });
    },
    []
  );

  // Sync HTML direction, language, dark theme, accent color, and corner radius
  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    document.documentElement.setAttribute('data-accent', state.appearance.accent || 'sky');
    document.documentElement.setAttribute('data-radius', state.appearance.radius || 'balanced');
  }, [state.lang, state.theme, state.appearance.accent, state.appearance.radius]);

  // Load remote Firestore store data on mount
  useEffect(() => {
    let active = true;
    void fetchRemoteStore().then((remote) => {
      if (!active || !remote) return;
      updateState((prev) => mergeState(createDefaultState(), { ...prev, ...remote }));
    });
    return () => {
      active = false;
    };
  }, [updateState]);

  // Subscribe to Firebase Auth changes
  useEffect(() => {
    return subscribeAuth((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void fetchUserOrders(nextUser.uid).then(setUserOrders);
        void fetchUserProfile(nextUser.uid).then((profile) => {
          updateState((prev) => ({
            ...prev,
            address: {
              name: profile?.name || nextUser.displayName || '',
              phone: profile?.phone || nextUser.phoneNumber || '',
              govId: profile?.govId || 'alex',
              area: profile?.area || 'العامرية أول',
              details: profile?.details || '',
            },
          }));
        });
      } else {
        setUserOrders([]);
      }
    });
  }, [updateState]);

  // Keyboard shortcut Ctrl+Shift+A / Cmd+Shift+A to open Admin panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleCats = useMemo(
    () => state.cats.filter((c) => c.visible !== false),
    [state.cats]
  );

  useEffect(() => {
    if (activeCat && !visibleCats.some((c) => c.id === activeCat)) {
      setActiveCat(null);
      setActiveSub(null);
    }
  }, [activeCat, visibleCats]);

  const activeCatObj = useMemo(
    () => visibleCats.find((c) => c.id === activeCat) || null,
    [visibleCats, activeCat]
  );

  const filteredProducts = useMemo(() => {
    const visibleIds = new Set(visibleCats.map((c) => c.id));
    const q = query.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    const list = state.products.filter((p) => {
      if (!visibleIds.has(p.cat)) return false;
      if (activeCat && p.cat !== activeCat) return false;
      if (activeSub && p.sub !== activeSub) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (onSaleOnly && !(p.oldPrice > p.price && p.price > 0)) return false;
      if (featuredOnly && !p.featured) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (q) {
        const hay = `${p.name} ${p.condition || ''} ${p.description || ''} ${getSubText(
          state.cats,
          p.cat,
          p.sub,
          state.lang
        )}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'stock') return [...list].sort((a, b) => b.stock - a.stock);
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [
    visibleCats,
    state.products,
    state.cats,
    state.lang,
    activeCat,
    activeSub,
    inStockOnly,
    onSaleOnly,
    featuredOnly,
    minPrice,
    maxPrice,
    query,
    sortBy,
  ]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, i) => sum + Number(i.qty || 0), 0),
    [state.cart]
  );

  const selectedProduct = useMemo(
    () => state.products.find((p) => p.id === selectedPid) || null,
    [state.products, selectedPid]
  );

  const refurbProduct = useMemo(
    () => state.products.find((p) => p.id === refurbModal.pid) || null,
    [state.products, refurbModal.pid]
  );

  const getInCartQty = useCallback(
    (pid: string) =>
      state.cart.reduce((sum, ci) => (ci.pid === pid ? sum + Number(ci.qty || 0) : sum), 0),
    [state.cart]
  );

  const addToCart = useCallback(
    (pid: string, qty = 1, openDrawer = false, seller?: SellerOption) => {
      const product = state.products.find((p) => p.id === pid);
      if (!product) return;

      if (!seller && isRefurbishedProduct(product)) {
        setRefurbModal({ pid, mode: openDrawer ? 'buy' : 'add' });
        return;
      }

      const maxStock = seller ? Number(seller.stock || 0) : Number(product.stock || 0);
      if (maxStock <= 0) return;

      const sellerKey = seller?.id || '';
      const existing = state.cart.find(
        (i) => i.pid === pid && (i.sellerId || '') === sellerKey
      );
      if (existing && existing.qty >= maxStock) {
        if (openDrawer) setCartOpen(true);
        else notify(t.maxStockToast);
        return;
      }

      updateState((prev) => {
        const found = prev.cart.find(
          (i) => i.pid === pid && (i.sellerId || '') === sellerKey
        );
        const nextCart = found
          ? prev.cart.map((i) =>
              i.pid === pid && (i.sellerId || '') === sellerKey
                ? { ...i, qty: Math.min(maxStock, i.qty + qty) }
                : i
            )
          : [
              ...prev.cart,
              {
                pid,
                qty: Math.min(maxStock, qty),
                ...(seller
                  ? {
                      sellerId: seller.id,
                      sellerName: seller.name,
                      unitPrice: seller.price,
                    }
                  : {}),
              },
            ];
        return { ...prev, cart: nextCart };
      });

      if (openDrawer) setCartOpen(true);
      else notify(t.addedToast);
    },
    [state.products, state.cart, updateState, notify, t.maxStockToast, t.addedToast]
  );

  const handlePlaceOrder = useCallback(async (): Promise<Order | null> => {
    const orderItems = state.cart
      .map((ci) => {
        const p = state.products.find((x) => x.id === ci.pid);
        if (!p) return null;
        const seller = ci.sellerId
          ? getProductSellers(p, state.merchants).find((s) => s.id === ci.sellerId)
          : undefined;
        const maxStock = seller ? seller.stock : p.stock;
        if (maxStock <= 0) return null;
        const qty = Math.min(maxStock, ci.qty);
        const price = ci.unitPrice ?? seller?.price ?? p.price;
        return {
          pid: p.id,
          name: p.name,
          qty,
          price,
          ...(ci.sellerId ? { sellerId: ci.sellerId } : {}),
          ...(ci.sellerName || seller?.name ? { sellerName: ci.sellerName || seller?.name } : {}),
        };
      })
      .filter(Boolean) as Order['items'];

    if (!orderItems.length) return null;

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
    const threshold = Number(state.shipping.freeThreshold || 0);
    const meetsFree = threshold > 0 && subtotal >= threshold;
    const shippingFee =
      state.shipping.mode === 'gov' && !meetsFree
        ? Number(state.shipping.rates?.[state.address.govId] || 0)
        : 0;
    const total = subtotal + shippingFee;

    const allowedPayments: PaymentMethod[] = [];
    if (state.paymentSettings.codEnabled) allowedPayments.push('cod');
    if (state.paymentSettings.instapayEnabled) allowedPayments.push('instapay');
    if (state.paymentSettings.walletEnabled) allowedPayments.push('wallet');
    const finalPayment = allowedPayments.includes(state.payMethod)
      ? state.payMethod
      : allowedPayments[0] || 'cod';

    const order: Order = {
      orderCode: `ORD-${Date.now().toString().slice(-6)}`,
      userId: user ? user.uid : null,
      userEmail: user ? user.email || user.phoneNumber || null : null,
      status: 'pending',
      payment: finalPayment,
      payRef: state.payRef,
      shippingMode: state.shipping.mode,
      shippingFee,
      address: { ...state.address },
      items: orderItems,
      subtotal,
      total,
      at: new Date().toLocaleString(state.lang === 'ar' ? 'ar-EG' : 'en-US'),
    };

    const nextStateProducts = state.products.map((p) => {
      const matching = orderItems.filter((oi) => oi.pid === p.id);
      if (!matching.length) return p;
      const totalSold = matching.reduce((sum, oi) => sum + oi.qty, 0);
      const nextSellers = p.sellers?.map((seller) => {
        const sellerSold = matching
          .filter((oi) => oi.sellerId === seller.id)
          .reduce((sum, oi) => sum + oi.qty, 0);
        return sellerSold ? { ...seller, stock: Math.max(0, seller.stock - sellerSold) } : seller;
      });
      return {
        ...p,
        stock: Math.max(0, p.stock - totalSold),
        ...(nextSellers ? { sellers: nextSellers } : {}),
      };
    });

    updateState(
      (prev) => ({
        ...prev,
        products: nextStateProducts,
        orders: [order, ...prev.orders],
        cart: [],
        payRef: '',
      }),
      true
    );

    await createRemoteOrder(order);
    if (user) {
      void fetchUserOrders(user.uid).then(setUserOrders);
    }

    return order;
  }, [state, user, updateState]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetAllFilters = () => {
    setActiveCat(null);
    setActiveSub(null);
    setQuery('');
    setSortBy('featured');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setFeaturedOnly(false);
    setMinPrice('');
    setMaxPrice('');
  };

  const resetHome = () => {
    resetAllFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headingText = activeCatObj
    ? activeSub
      ? `${activeCatObj[state.lang]} — ${getSubText(
          state.cats,
          activeCatObj.id,
          activeSub,
          state.lang
        )}`
      : activeCatObj[state.lang]
    : t.catalogTitle;

  const gridColsCls =
    state.appearance.gridCols === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3';

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#050814] dark:text-slate-100">
      <AmbientBackdrop theme={state.theme} />
      <Header
        storeName={state.store.name}
        lang={state.lang}
        theme={state.theme}
        cartCount={cartCount}
        announcement={state.announcement}
        categories={state.cats}
        activeCat={activeCat}
        userEmail={
          user
            ? user.email || user.phoneNumber || (user.isAnonymous ? t.guestAccountLabel : null)
            : null
        }
        onSelectHome={resetHome}
        onSelectCategory={(catId) => {
          setActiveCat(catId);
          setActiveSub(null);
        }}
        onToggleLang={() =>
          updateState((prev) => ({ ...prev, lang: prev.lang === 'ar' ? 'en' : 'ar' }))
        }
        onToggleTheme={() =>
          updateState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          hero={state.hero}
          trustStrip={state.trustStrip}
          lang={state.lang}
          productCount={state.products.length}
          onBrowse={scrollToCatalog}
        />

        {/* Catalog Layout with Collapsible Side Panel */}
        <section id="catalog" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 lg:py-12">
          {/* Top Catalog Bar */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              {/* Desktop Sidebar Toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpenDesktop((v) => !v)}
                className="hidden lg:inline-flex h-9 items-center gap-2 btn-radius border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {sidebarOpenDesktop ? (
                  <>
                    <PanelLeftClose className="h-4 w-4" />
                    <span>{t.hideSidebar}</span>
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="h-4 w-4" />
                    <span>{t.showSidebar}</span>
                  </>
                )}
              </button>

              {/* Mobile Sidebar Drawer Trigger */}
              <button
                type="button"
                onClick={() => setSidebarOpenMobile(true)}
                className="inline-flex lg:hidden h-9 items-center gap-2 btn-radius border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{t.showSidebar}</span>
              </button>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {headingText}
              </h2>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                ({filteredProducts.length} {t.resultsCount})
              </span>
            </div>

            {state.appearance.showSearchInToolbar && (
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.search}
                    className="h-10 w-full btn-radius border border-slate-300 bg-white ps-9 pe-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 end-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label={t.sortLabel}
                  className="h-10 w-full sm:w-44 btn-radius border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 cursor-pointer"
                >
                  <option value="featured">{t.sortFeatured}</option>
                  <option value="price_asc">{t.sortPriceAsc}</option>
                  <option value="price_desc">{t.sortPriceDesc}</option>
                  <option value="stock">{t.sortStock}</option>
                </select>
              </div>
            )}
          </div>

          {/* Side Panel + Product Grid */}
          <div className="flex items-start gap-6">
            <StoreSidebar
              openDesktop={sidebarOpenDesktop}
              openMobile={sidebarOpenMobile}
              lang={state.lang}
              currency={currency}
              categories={state.cats}
              products={state.products}
              activeCat={activeCat}
              activeSub={activeSub}
              inStockOnly={inStockOnly}
              onSaleOnly={onSaleOnly}
              featuredOnly={featuredOnly}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onCloseMobile={() => setSidebarOpenMobile(false)}
              onSelectCategory={(catId, sub = null) => {
                setActiveCat(catId);
                setActiveSub(sub);
              }}
              onToggleInStock={setInStockOnly}
              onToggleOnSale={setOnSaleOnly}
              onToggleFeatured={setFeaturedOnly}
              onChangeMinPrice={setMinPrice}
              onChangeMaxPrice={setMaxPrice}
              onResetAll={resetAllFilters}
            />

            <div className="min-w-0 flex-1">
              {filteredProducts.length > 0 ? (
                <div className={`grid gap-5 ${gridColsCls}`}>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cats={state.cats}
                      merchants={state.merchants}
                      lang={state.lang}
                      currency={currency}
                      appearance={state.appearance}
                      inCartQty={getInCartQty(product.id)}
                      onOpen={(pid) => setSelectedPid(pid)}
                      onAdd={(pid, qty) => addToCart(pid, qty, false)}
                      onBuyNow={(pid, qty) => addToCart(pid, qty, true)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center card-radius border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-[#111827]">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {t.noMatch}
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 h-9 btn-radius border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {t.clearFilters}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer
        store={state.store}
        footer={state.footer}
        lang={state.lang}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ProductModal
        product={selectedProduct}
        cats={state.cats}
        merchants={state.merchants}
        lang={state.lang}
        currency={currency}
        inCartQty={selectedProduct ? getInCartQty(selectedProduct.id) : 0}
        onClose={() => setSelectedPid(null)}
        onAdd={(pid, qty) => addToCart(pid, qty, false)}
        onBuyNow={(pid, qty) => addToCart(pid, qty, true)}
        onZoom={(images, index) => setZoomState({ open: true, images, index })}
      />

      <RefurbishedOrderModal
        product={refurbProduct}
        merchants={state.merchants}
        lang={state.lang}
        currency={currency}
        initialMode={refurbModal.mode}
        onClose={() => setRefurbModal({ pid: null, mode: 'add' })}
        onConfirm={({ pid, qty, seller, openCart }) => {
          addToCart(pid, qty, openCart, seller);
        }}
      />

      <CartDrawer
        open={cartOpen}
        lang={state.lang}
        currency={currency}
        cart={state.cart}
        products={state.products}
        merchants={state.merchants}
        address={state.address}
        payMethod={state.payMethod}
        payRef={state.payRef}
        paymentSettings={state.paymentSettings}
        shipping={state.shipping}
        store={state.store}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(pid, qty, sellerId) => {
          const p = state.products.find((x) => x.id === pid);
          const seller =
            sellerId && p
              ? getProductSellers(p, state.merchants).find((s) => s.id === sellerId)
              : undefined;
          const maxStock = seller ? seller.stock : p ? p.stock : qty;
          const sellerKey = sellerId || '';
          updateState((prev) => ({
            ...prev,
            cart: prev.cart.map((ci) =>
              ci.pid === pid && (ci.sellerId || '') === sellerKey
                ? { ...ci, qty: Math.max(1, Math.min(maxStock, qty)) }
                : ci
            ),
          }));
        }}
        onRemoveItem={(pid, sellerId) => {
          const sellerKey = sellerId || '';
          updateState((prev) => ({
            ...prev,
            cart: prev.cart.filter(
              (ci) => !(ci.pid === pid && (ci.sellerId || '') === sellerKey)
            ),
          }));
        }}
        onUpdateAddress={(address) => {
          updateState((prev) => ({ ...prev, address }));
          if (user) {
            void saveUserProfile(user.uid, {
              name: address.name,
              email: user.email || undefined,
              phone: address.phone,
              govId: address.govId,
              area: address.area,
              details: address.details,
            });
          }
        }}
        onUpdatePayMethod={(payMethod) => updateState((prev) => ({ ...prev, payMethod }))}
        onUpdatePayRef={(payRef) => updateState((prev) => ({ ...prev, payRef }))}
        onPlaceOrder={handlePlaceOrder}
        onNotify={notify}
      />

      <AccountModal
        open={accountOpen}
        lang={state.lang}
        currency={currency}
        user={user}
        orders={userOrders}
        address={state.address}
        onSaveAddress={(address) => {
          updateState((prev) => ({ ...prev, address }));
          if (user) {
            void saveUserProfile(user.uid, {
              name: address.name,
              email: user.email || undefined,
              phone: address.phone,
              govId: address.govId,
              area: address.area,
              details: address.details,
            });
          }
        }}
        onClose={() => setAccountOpen(false)}
        onNotify={notify}
      />

      <AdminModal
        open={adminOpen}
        authed={adminAuthed}
        state={state}
        onAuthSuccess={() => setAdminAuthed(true)}
        onLock={() => {
          setAdminAuthed(false);
          setAdminOpen(false);
        }}
        onClose={() => setAdminOpen(false)}
        onUpdateState={updateState}
        onPreviewSplash={() => setSplashOpen(true)}
        onNotify={notify}
      />

      <ZoomLightbox
        open={zoomState.open}
        images={zoomState.images}
        startIndex={zoomState.index}
        onClose={() => setZoomState((prev) => ({ ...prev, open: false }))}
      />

      <SplashOverlay
        open={splashOpen}
        media={state.splashMedia}
        blend={state.splashBlend}
        onClose={() => setSplashOpen(false)}
      />

      <FloatingWhatsApp phone={state.store.whatsapp} lang={state.lang} />

      <Toast message={toastMsg} />
    </div>
  );
}
