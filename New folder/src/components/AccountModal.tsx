import { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  User as UserIcon,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { ConfirmationResult, RecaptchaVerifier, User } from 'firebase/auth';
import type { Address, Lang, Order } from '../types/store';
import { EG_GOVS } from '../data/defaults';
import { getTxt } from '../data/translations';
import {
  createPhoneRecaptcha,
  fbReady,
  registerCustomer,
  saveUserProfile,
  sendPhoneOtp,
  signInCustomer,
  signInGuest,
  signInWithGoogle,
  signOutCustomer,
} from '../lib/firebase';
import { formatCurrency, getGov } from '../lib/utils';
import { BrandLogo } from './BrandLogo';

interface AccountModalProps {
  open: boolean;
  lang: Lang;
  currency: string;
  user: User | null;
  orders: Order[];
  address: Address;
  onSaveAddress: (addr: Address) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type AuthMode = 'login' | 'register' | 'phone';

export function AccountModal({
  open,
  lang,
  currency,
  user,
  orders,
  address,
  onSaveAddress,
  onClose,
  onNotify,
}: AccountModalProps) {
  const t = getTxt(lang);
  const isAr = lang === 'ar';

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState(address.name || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [phone, setPhone] = useState(address.phone || '');
  const [govId, setGovId] = useState(address.govId || 'alex');
  const [area, setArea] = useState(address.area || getGov(address.govId || 'alex').areas[0][0]);
  const [details, setDetails] = useState(address.details || '');

  // Phone OTP state
  const [otpPhone, setOtpPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpStep, setOtpStep] = useState<'enter_phone' | 'enter_code'>('enter_phone');
  const [confirmResult, setConfirmResult] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [addrSaved, setAddrSaved] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [loading, setLoading] = useState(false);

  const clearRecaptcha = () => {
    try {
      recaptchaRef.current?.clear();
    } catch {
      // ignore
    }
    recaptchaRef.current = null;
    const container = document.getElementById('netora-recaptcha-container');
    if (container) container.replaceChildren();
  };

  useEffect(() => {
    if (!open) {
      setError('');
      setInfoMsg('');
      setAddrSaved(false);
      setPassword('');
      setShowPass(false);
      setOtpCode('');
      setOtpStep('enter_phone');
      setConfirmResult(null);
      clearRecaptcha();
      return;
    }
    setName(address.name || user?.displayName || '');
    setPhone(address.phone || user?.phoneNumber || '');
    const g = getGov(address.govId || 'alex');
    setGovId(g.id);
    const hasArea = g.areas.some((a) => a[0] === address.area);
    setArea(hasArea ? address.area : g.areas[0][0]);
    setDetails(address.details || '');
  }, [open, address, user]);

  useEffect(() => () => clearRecaptcha(), []);

  if (!open) return null;

  const selectedGov = getGov(govId);

  const handleGovChange = (nextGovId: string) => {
    const nextGov = getGov(nextGovId);
    setGovId(nextGov.id);
    setArea(nextGov.areas[0][0]);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (!fbReady()) {
      setError(t.fbUnavailable);
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInCustomer(email.trim(), password);
      } else {
        const nextAddress: Address = {
          name: name.trim(),
          phone: phone.trim(),
          govId,
          area,
          details: details.trim(),
        };
        await registerCustomer(name.trim(), email.trim(), password, nextAddress);
        onSaveAddress(nextAddress);
      }
      onNotify(t.savedOk);
      onClose();
    } catch {
      setError(t.authErr);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfoMsg('');
    if (!fbReady()) {
      setError(t.fbUnavailable);
      return;
    }
    setLoading(true);
    try {
      await signInWithGoogle();
      onNotify(t.savedOk);
    } catch {
      setError(t.googleErr);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    setError('');
    setInfoMsg('');
    if (!fbReady()) {
      setError(t.fbUnavailable);
      return;
    }
    setLoading(true);
    try {
      await signInGuest();
      onNotify(t.savedOk);
      onClose();
    } catch {
      setError(t.guestErr);
    } finally {
      setLoading(false);
    }
  };

  const mapOtpError = (err: unknown): string => {
    const code =
      (typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '') ||
      (err instanceof Error ? err.message : '');

    if (code === 'INVALID_PHONE' || code.includes('auth/invalid-phone-number')) {
      return isAr
        ? 'رقم الهاتف غير صحيح. اكتب رقم مصري صحيح مثل 01012345678'
        : 'Invalid phone number. Enter a valid Egyptian number like 01012345678.';
    }
    if (code.includes('auth/operation-not-allowed')) {
      return isAr
        ? 'تسجيل الدخول بالهاتف غير مفعّل في إعدادات Firebase Authentication. فعّل خيار Phone من لوحة Firebase.'
        : 'Phone sign-in is disabled in Firebase Authentication. Enable Phone under Sign-in method.';
    }
    if (code.includes('auth/billing-not-enabled')) {
      return isAr
        ? 'إرسال رسائل SMS الحقيقية في Firebase يحتاج تفعيل خطة Blaze أو إضافة رقم اختبار في إعدادات Phone داخل Firebase.'
        : 'Sending real SMS requires Firebase Blaze billing (or adding a test phone number in Firebase Auth settings).';
    }
    if (code.includes('auth/unauthorized-domain')) {
      return isAr
        ? 'هذا الرابط غير مضاف في Authorized domains داخل Firebase Authentication.'
        : 'This domain is not listed under Authorized domains in Firebase Authentication.';
    }
    if (code.includes('auth/captcha-check-failed') || code.includes('auth/invalid-app-credential')) {
      return isAr
        ? 'فشل التحقق الأمني (reCAPTCHA). أعد المحاولة وتأكد من إضافة الدومين في Firebase.'
        : 'Security verification (reCAPTCHA) failed. Retry and check your Firebase authorized domains.';
    }
    if (code.includes('auth/too-many-requests')) {
      return isAr
        ? 'تم إرسال محاولات كثيرة، انتظر قليلاً ثم حاول مرة أخرى.'
        : 'Too many attempts. Please wait a moment and try again.';
    }
    if (code.includes('auth/quota-exceeded')) {
      return isAr
        ? 'تم استهلاك الحد المسموح لرسائل التحقق اليوم في Firebase.'
        : 'Daily SMS verification quota exceeded in Firebase.';
    }
    return t.otpErrGeneral;
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setInfoMsg('');
    if (!fbReady()) {
      setError(t.fbUnavailable);
      return;
    }
    setLoading(true);
    try {
      clearRecaptcha();
      const verifier = createPhoneRecaptcha('netora-recaptcha-container');
      recaptchaRef.current = verifier;
      const result = await sendPhoneOtp(otpPhone, verifier);
      setConfirmResult(result);
      setOtpStep('enter_code');
      setInfoMsg(t.otpSentMsg);
    } catch (err) {
      clearRecaptcha();
      setError(mapOtpError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmResult) return;
    setError('');
    setLoading(true);
    try {
      await confirmResult.confirm(otpCode.trim());
      onNotify(t.savedOk);
    } catch {
      setError(t.otpErrInvalid);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    setAddrSaved(false);
    const nextAddress: Address = {
      name: name.trim(),
      phone: phone.trim(),
      govId,
      area,
      details: details.trim(),
    };
    try {
      onSaveAddress(nextAddress);
      if (user) {
        await saveUserProfile(user.uid, {
          name: nextAddress.name,
          email: user.email || undefined,
          phone: nextAddress.phone,
          govId: nextAddress.govId,
          area: nextAddress.area,
          details: nextAddress.details,
        });
      }
      setAddrSaved(true);
      onNotify(t.savedOk);
    } finally {
      setSavingAddr(false);
    }
  };

  const statusLabel = (s: Order['status']) =>
    s === 'sold' ? t.sold : s === 'refunded' ? t.refunded : t.pending;

  const userDisplay = user?.isAnonymous
    ? t.guestAccountLabel
    : user?.email || user?.phoneNumber || user?.displayName || t.account;

  const userInitial = (user?.displayName || user?.email || user?.phoneNumber || 'G')
    .charAt(0)
    .toUpperCase();

  const labelCls =
    'mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300';
  const inputCls =
    'h-11 w-full rounded-xl border border-slate-300/90 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[var(--netora-accent)] focus:outline-none focus:ring-3 focus:ring-sky-500/15 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.account}
        className="max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f1623]"
      >
        {/* Modal Header with NetOra Identity */}
        <div className="relative border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-6 pb-5 pt-5 dark:border-slate-800/80 dark:from-slate-900/80 dark:to-[#0f1623]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 end-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-start gap-2">
            <BrandLogo size="sm" />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {user ? t.account : mode === 'login' ? t.loginTab : mode === 'register' ? t.registerTab : t.authPhoneTab}
              </h2>
              {!user && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.authWelcomeSub}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Invisible container required by Firebase Phone Auth RecaptchaVerifier */}
        <div id="netora-recaptcha-container" />

        <div className="p-6">
          {user ? (
            <div className="space-y-6">
              {/* Account Summary Banner */}
              <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 font-display text-base font-bold text-white shadow-xs">
                  {user.isAnonymous ? <UserCheck className="h-5 w-5" /> : userInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.signedInAs}
                  </p>
                  <p
                    dir={user.isAnonymous ? undefined : 'ltr'}
                    className="truncate text-start font-mono text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {userDisplay}
                  </p>
                </div>
              </div>

              {/* Saved Location Editor */}
              <form
                onSubmit={handleSaveLocation}
                className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/30"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <MapPin className="h-4 w-4 accent-text" />
                  <span>{t.savedLocation}</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{t.fullName}</label>
                    <input
                      type="text"
                      placeholder={t.fullName}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{t.phone}</label>
                    <input
                      type="tel"
                      dir="ltr"
                      placeholder="01012345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{t.gov}</label>
                    <select
                      value={govId}
                      onChange={(e) => handleGovChange(e.target.value)}
                      className={inputCls}
                    >
                      {EG_GOVS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>{t.area}</label>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className={inputCls}
                    >
                      {selectedGov.areas.map((a) => (
                        <option key={a[0]} value={a[0]}>
                          {a[isAr ? 0 : 1]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>{t.address}</label>
                  <textarea
                    rows={2}
                    placeholder={t.address}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full rounded-xl border border-slate-300/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none focus:ring-3 focus:ring-sky-500/15 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100"
                  />
                </div>

                {addrSaved && (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {isAr ? 'تم حفظ العنوان في حسابك بنجاح' : 'Address saved to your account.'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingAddr}
                  className="h-10 w-full rounded-xl accent-bg text-xs font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingAddr ? (isAr ? 'جاري الحفظ...' : 'Saving...') : t.saveLocation}
                </button>
              </form>

              {/* Order History */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Package className="h-4 w-4 accent-text" />
                  <span>{t.myOrders}</span>
                </div>

                {orders.length ? (
                  <div className="max-h-44 space-y-2 overflow-y-auto pe-1">
                    {orders.map((order) => (
                      <div
                        key={order.id || order.orderCode}
                        className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {order.orderCode}
                          </span>
                          <span className="font-semibold accent-text">
                            {statusLabel(order.status)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{order.at}</span>
                          <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                            {formatCurrency(order.total || 0, currency)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {t.ordersEmpty}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await signOutCustomer();
                  onClose();
                }}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.logout}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Polished Segmented Mode Switcher */}
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                {(
                  [
                    ['login', t.loginTab, LogIn],
                    ['register', t.registerTab, UserPlus],
                    ['phone', t.authPhoneTab, Phone],
                  ] as const
                ).map(([key, label, Icon]) => {
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setMode(key);
                        setError('');
                        setInfoMsg('');
                      }}
                      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'accent-text' : ''}`} />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {mode === 'phone' ? (
                <div className="space-y-4">
                  {/* Visual 2-Step Phone OTP Progress */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div
                      className={`border-b-2 pb-1.5 ${
                        otpStep === 'enter_phone'
                          ? 'border-[var(--netora-accent)] text-slate-900 dark:text-white'
                          : 'border-emerald-500 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {t.phoneStepLabel}
                    </div>
                    <div
                      className={`border-b-2 pb-1.5 ${
                        otpStep === 'enter_code'
                          ? 'border-[var(--netora-accent)] text-slate-900 dark:text-white'
                          : 'border-slate-200 text-slate-400 dark:border-slate-800'
                      }`}
                    >
                      {t.otpStepLabel}
                    </div>
                  </div>

                  {otpStep === 'enter_phone' ? (
                    <form onSubmit={handleSendOtp} className="space-y-3.5">
                      <div>
                        <label className={labelCls}>{t.phone}</label>
                        <div className="flex overflow-hidden rounded-xl border border-slate-300/90 bg-white focus-within:border-[var(--netora-accent)] focus-within:ring-3 focus-within:ring-sky-500/15 dark:border-slate-700 dark:bg-slate-900/90">
                          <span
                            dir="ltr"
                            className="inline-flex h-11 shrink-0 items-center border-e border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
                          >
                            +20
                          </span>
                          <input
                            type="tel"
                            required
                            dir="ltr"
                            placeholder="1012345678"
                            value={otpPhone}
                            onChange={(e) => setOtpPhone(e.target.value)}
                            className="h-11 flex-1 bg-transparent px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {t.phoneHint}
                        </p>
                      </div>

                      {error && (
                        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl accent-bg text-sm font-semibold shadow-xs disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>{t.sendOtpBtn}</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                      {infoMsg && (
                        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {infoMsg}
                        </p>
                      )}
                      <div>
                        <label className={labelCls}>{t.otpPlaceholder}</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          dir="ltr"
                          placeholder="• • • • • •"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D+/g, ''))}
                          className={`${inputCls} text-center font-mono text-lg font-bold tracking-[0.45em]`}
                        />
                      </div>
                      {error && (
                        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                          {error}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={loading || otpCode.length < 4}
                        className="h-11 w-full rounded-xl accent-bg text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {t.verifyOtpBtn}
                      </button>
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setOtpStep('enter_phone');
                            setOtpCode('');
                            setError('');
                            setInfoMsg('');
                          }}
                          className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                        >
                          {t.changePhoneBtn}
                        </button>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => void handleSendOtp()}
                          className="font-semibold accent-text hover:opacity-80 cursor-pointer"
                        >
                          {t.resendOtpBtn}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <form onSubmit={handleEmailSubmit} className="space-y-3.5">
                  {mode === 'register' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>{t.fullName}</label>
                        <div className="relative">
                          <UserIcon className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            required
                            placeholder={t.fullName}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={`${inputCls} ps-9`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelCls}>{t.phone}</label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="tel"
                            required
                            dir="ltr"
                            placeholder="01012345678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className={`${inputCls} ps-9 font-mono`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className={labelCls}>{t.email}</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        dir="ltr"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`${inputCls} ps-9`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>{t.passwordLbl}</label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        dir="ltr"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`${inputCls} ps-9 pe-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 end-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {mode === 'register' && (
                    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        <MapPin className="h-3.5 w-3.5 accent-text" />
                        <span>{t.deliveryInfoSec}</span>
                      </p>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelCls}>{t.gov}</label>
                          <select
                            value={govId}
                            onChange={(e) => handleGovChange(e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          >
                            {EG_GOVS.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g[lang]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>{t.area}</label>
                          <select
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          >
                            {selectedGov.areas.map((a) => (
                              <option key={a[0]} value={a[0]}>
                                {a[isAr ? 0 : 1]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <input
                        type="text"
                        placeholder={t.address}
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--netora-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                  )}

                  {error && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full rounded-xl accent-bg text-sm font-semibold shadow-xs disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {mode === 'login' ? t.loginTab : t.registerTab}
                  </button>
                </form>
              )}

              {/* Clean Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span className="text-[11px] font-medium text-slate-400">{t.authOrDivider}</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              {/* Balanced Stacked Social & Guest Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSignIn}
                  className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  <span>{t.continueGoogle}</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGuestSignIn}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <UserCheck className="h-4 w-4 shrink-0" />
                  <span>{t.continueGuest}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
