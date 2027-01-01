export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';
export type AccentColor = 'sky' | 'indigo' | 'emerald' | 'slate' | 'amber';
export type RadiusStyle = 'sharp' | 'balanced' | 'soft';
export type AnnStyle = 'dark' | 'accent' | 'light';
export type PaymentMethod = 'cod' | 'instapay' | 'wallet';
export type OrderStatus = 'pending' | 'sold' | 'refunded';
export type ShippingMode = 'recipient' | 'gov';
export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'stock';

export interface Governorate {
  id: string;
  ar: string;
  en: string;
  areas: [string, string][];
}

export interface Category {
  id: string;
  ar: string;
  en: string;
  visible: boolean;
  subs: [string, string][];
}

export interface SellerOption {
  id: string;
  name: string;
  price: number;
  stock: number;
  condition?: string;
  city?: string;
}

export interface Merchant {
  id: string;
  name: string;
  city?: string;
  phone?: string;
  defaultCondition?: string;
  defaultPrice?: number;
  defaultStock?: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  cat: string;
  sub: string;
  price: number;
  oldPrice: number;
  stock: number;
  condition: string;
  description?: string;
  featured?: boolean;
  isRefurbished?: boolean;
  sellers?: SellerOption[];
  images: string[];
}

export interface CartItem {
  pid: string;
  qty: number;
  sellerId?: string;
  sellerName?: string;
  unitPrice?: number;
}

export interface Address {
  name: string;
  phone: string;
  govId: string;
  area: string;
  details: string;
}

export interface OrderItem {
  pid: string;
  name: string;
  qty: number;
  price: number;
  sellerId?: string;
  sellerName?: string;
}

export interface Order {
  id?: string;
  orderCode: string;
  userId: string | null;
  userEmail: string | null;
  status: OrderStatus;
  payment: PaymentMethod;
  payRef: string;
  shippingMode: ShippingMode;
  shippingFee: number;
  address: Address;
  items: OrderItem[];
  subtotal: number;
  total: number;
  at: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  ar: string;
  en: string;
  style: AnnStyle;
}

export interface HeroConfig {
  enabled: boolean;
  kickerAr: string;
  kickerEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  ctaAr: string;
  ctaEn: string;
  image: string;
}

export interface TrustItem {
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

export interface TrustStripConfig {
  enabled: boolean;
  items: [TrustItem, TrustItem, TrustItem];
}

export interface AppearanceConfig {
  accent: AccentColor;
  radius: RadiusStyle;
  gridCols: 3 | 4;
  sidebarDefaultOpen: boolean;
  showStockCount: boolean;
  showDiscountBadge: boolean;
  showQuickBuy: boolean;
  showSearchInToolbar: boolean;
}

export interface PaymentSettings {
  codEnabled: boolean;
  instapayEnabled: boolean;
  walletEnabled: boolean;
  noteAr: string;
  noteEn: string;
}

export interface FooterConfig {
  taglineAr: string;
  taglineEn: string;
  showPhones: boolean;
  showEmail: boolean;
  showWhatsAppBtn: boolean;
  showAdminLink: boolean;
}

export interface ShippingConfig {
  mode: ShippingMode;
  freeThreshold: number;
  rates: Record<string, number>;
}

export interface StoreConfig {
  name: string;
  whatsapp: string;
  email: string;
  currencyAr: string;
  currencyEn: string;
  instapay: string;
  wallet: string;
}

export interface StoreState {
  lang: Lang;
  theme: Theme;
  splashMedia: string;
  splashEnabled: boolean;
  splashBlend: boolean;
  announcement: AnnouncementConfig;
  hero: HeroConfig;
  trustStrip: TrustStripConfig;
  appearance: AppearanceConfig;
  paymentSettings: PaymentSettings;
  footer: FooterConfig;
  shipping: ShippingConfig;
  store: StoreConfig;
  cats: Category[];
  merchants: Merchant[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  address: Address;
  payMethod: PaymentMethod;
  payRef: string;
}
