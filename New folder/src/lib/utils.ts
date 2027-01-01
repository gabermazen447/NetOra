import { ADMIN_PASS_SHA256, DEFAULT_WA, EG_GOVS } from '../data/defaults';
import type {
  Address,
  Category,
  Governorate,
  Lang,
  Merchant,
  Product,
  SellerOption,
} from '../types/store';

export function isRefurbishedProduct(product: Product): boolean {
  return Boolean(
    product.isRefurbished ||
      product.sub === 'أكسسات مجددة' ||
      (Array.isArray(product.sellers) && product.sellers.length > 0)
  );
}

export function getProductSellers(product: Product, merchants?: Merchant[]): SellerOption[] {
  const merchantList = Array.isArray(merchants) ? merchants : [];
  const merchantMap = new Map(merchantList.map((m) => [m.id, m]));
  const baseSellers: SellerOption[] =
    Array.isArray(product.sellers) && product.sellers.length > 0 ? product.sellers : [];

  const merged: SellerOption[] = [];
  const seen = new Set<string>();

  // 1. Keep product-specific sellers (syncing display details if linked to directory)
  for (const s of baseSellers) {
    const dir = merchantMap.get(s.id);
    if (dir && dir.active === false) continue;
    seen.add(s.id);
    merged.push({
      ...s,
      name: dir?.name || s.name,
      city: dir?.city ?? s.city,
      condition: s.condition || dir?.defaultCondition || product.condition || '',
    });
  }

  // 2. Include every active merchant from the global directory even if not manually attached yet
  for (const m of merchantList) {
    if (m.active === false || seen.has(m.id)) continue;
    seen.add(m.id);
    merged.push({
      id: m.id,
      name: m.name,
      price: m.defaultPrice && m.defaultPrice > 0 ? m.defaultPrice : product.price,
      stock:
        typeof m.defaultStock === 'number' && m.defaultStock > 0
          ? m.defaultStock
          : Math.max(1, product.stock || 1),
      city: m.city || '',
      condition: m.defaultCondition || product.condition || '',
    });
  }

  if (merged.length > 0) return merged;
  if (baseSellers.length > 0) return baseSellers;

  return [
    {
      id: 'default_netora',
      name: 'NetOra Direct',
      price: product.price,
      stock: product.stock,
      condition: product.condition || '',
      city: '',
    },
  ];
}

export function normalizeWaPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (!digits) return DEFAULT_WA;
  if (digits.startsWith('00')) return digits.slice(2);
  return digits.startsWith('01') && digits.length === 11 ? `2${digits}` : digits;
}

export function getGov(id: string): Governorate {
  return EG_GOVS.find((g) => g.id === id) || EG_GOVS[2];
}

export function getSubText(
  cats: Category[],
  catId: string,
  subAr: string,
  lang: Lang
): string {
  const cat = cats.find((c) => c.id === catId) || cats[0];
  const found = cat?.subs.find((s) => s[0] === subAr);
  return found ? found[lang === 'ar' ? 0 : 1] : subAr || (cat ? cat[lang] : '');
}

export function hasCompleteAddress(a: Address): boolean {
  return Boolean(a.name.trim() && a.phone.trim() && a.details.trim());
}

export function formatCurrency(amount: number, currency: string): string {
  return `${Math.round(amount).toLocaleString('en-US')} ${currency}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export async function verifyAdminPasscode(input: string): Promise<boolean> {
  if (!input) return false;
  try {
    const encoded = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hashHex === ADMIN_PASS_SHA256;
  } catch {
    return false;
  }
}
