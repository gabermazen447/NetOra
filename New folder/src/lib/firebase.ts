import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  type Firestore,
} from 'firebase/firestore';
import type { Address, Order, StoreState } from '../types/store';

const firebaseConfig = {
  apiKey: 'AIzaSyD8uTnF7e3HXrNd_8rI0Q4q4DypK9oXolU',
  authDomain: 'netorastore.firebaseapp.com',
  projectId: 'netorastore',
  storageBucket: 'netorastore.firebasestorage.app',
  messagingSenderId: '600197587896',
  appId: '1:600197587896:web:42dabc83ede0cf2d8ae54d',
  measurementId: 'G-N1E6PC4HQS',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let ready = false;

try {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  ready = true;
} catch {
  ready = false;
}

export const fbReady = () => ready;
export const fbAuth = () => auth;
export const fbDb = () => db;

export async function fetchRemoteStore(): Promise<Partial<StoreState> | null> {
  if (!ready || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'store', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as Partial<StoreState>;
  } catch {
    return null;
  }
}

export async function pushRemoteStore(state: StoreState): Promise<void> {
  if (!ready || !db) return;
  try {
    await setDoc(
      doc(db, 'store', 'main'),
      {
        cats: state.cats,
        merchants: state.merchants,
        products: state.products,
        announcement: state.announcement,
        hero: state.hero,
        trustStrip: state.trustStrip,
        appearance: state.appearance,
        paymentSettings: state.paymentSettings,
        footer: state.footer,
        shipping: state.shipping,
        store: state.store,
      },
      { merge: true }
    );
  } catch {
    // Silent fallback to localStorage
  }
}

export async function createRemoteOrder(order: Order): Promise<void> {
  if (!ready || !db) return;
  try {
    await addDoc(collection(db, 'orders'), order);
  } catch {
    // Silent fallback to localStorage
  }
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  if (!ready || !db || !uid) return [];
  try {
    const q = query(collection(db, 'orders'), where('userId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Order) }));
  } catch {
    return [];
  }
}

export interface CustomerProfile {
  name?: string;
  email?: string;
  phone?: string;
  govId?: string;
  area?: string;
  details?: string;
}

const PROFILE_CACHE_PREFIX = 'netora_user_profile_';

function readLocalUserProfile(uid: string): CustomerProfile | null {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(`${PROFILE_CACHE_PREFIX}${uid}`);
    return raw ? (JSON.parse(raw) as CustomerProfile) : null;
  } catch {
    return null;
  }
}

function writeLocalUserProfile(uid: string, profile: CustomerProfile): void {
  if (!uid) return;
  try {
    const prev = readLocalUserProfile(uid) || {};
    localStorage.setItem(`${PROFILE_CACHE_PREFIX}${uid}`, JSON.stringify({ ...prev, ...profile }));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchUserProfile(uid: string): Promise<CustomerProfile | null> {
  const local = readLocalUserProfile(uid);
  if (!ready || !db || !uid) return local;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return local;
    const remote = snap.data() as CustomerProfile;
    const merged: CustomerProfile = {
      name: remote.name || local?.name || '',
      email: remote.email || local?.email || '',
      phone: remote.phone || local?.phone || '',
      govId: remote.govId || local?.govId || 'alex',
      area: remote.area || local?.area || '',
      details: remote.details || local?.details || '',
    };
    writeLocalUserProfile(uid, merged);
    return merged;
  } catch {
    return local;
  }
}

export async function saveUserProfile(
  uid: string,
  profile: CustomerProfile
): Promise<{ ok: boolean; syncedRemote: boolean }> {
  writeLocalUserProfile(uid, profile);
  if (!ready || !db || !uid) return { ok: true, syncedRemote: false };
  try {
    await setDoc(doc(db, 'users', uid), profile, { merge: true });
    return { ok: true, syncedRemote: true };
  } catch {
    return { ok: true, syncedRemote: false };
  }
}

export async function registerCustomer(
  name: string,
  email: string,
  pass: string,
  address?: Partial<Address>
): Promise<User> {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  if (db) {
    try {
      await setDoc(
        doc(db, 'users', cred.user.uid),
        {
          name,
          email,
          phone: address?.phone || '',
          govId: address?.govId || 'alex',
          area: address?.area || 'العامرية أول',
          details: address?.details || '',
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch {
      // Ignore profile write errors
    }
  }
  return cred.user;
}

export async function signInCustomer(email: string, pass: string): Promise<User> {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const cred = await signInWithEmailAndPassword(auth, email, pass);
  return cred.user;
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInGuest(): Promise<User> {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const cred = await signInAnonymously(auth);
  return cred.user;
}

function toAsciiDigits(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function toEgyptE164(raw: string): string {
  const normalized = toAsciiDigits(raw).trim();
  const cleaned = normalized.replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+2001') && cleaned.length === 14) return `+20${cleaned.slice(4)}`;
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('2001') && cleaned.length === 13) return `+20${cleaned.slice(3)}`;
  if (cleaned.startsWith('01') && cleaned.length === 11) return `+2${cleaned}`;
  if (cleaned.startsWith('20') && cleaned.length === 12) return `+${cleaned}`;
  if (cleaned.startsWith('1') && cleaned.length === 10) return `+20${cleaned}`;
  return `+20${cleaned.replace(/^0+/, '')}`;
}

export function createPhoneRecaptcha(containerId: string): RecaptchaVerifier {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const container = document.getElementById(containerId);
  if (container) {
    container.replaceChildren();
  }
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
}

export async function sendPhoneOtp(
  phoneRaw: string,
  verifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  if (!auth) throw new Error('AUTH_UNAVAILABLE');
  const e164 = toEgyptE164(phoneRaw);
  if (!/^\+\d{10,15}$/.test(e164)) {
    throw new Error('INVALID_PHONE');
  }
  await verifier.render();
  return signInWithPhoneNumber(auth, e164, verifier);
}

export async function signOutCustomer(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}
