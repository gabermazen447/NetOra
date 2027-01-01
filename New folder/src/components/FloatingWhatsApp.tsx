import { normalizeWaPhone } from '../lib/utils';
import type { Lang } from '../types/store';

interface FloatingWhatsAppProps {
  phone: string;
  lang: Lang;
}

export function FloatingWhatsApp({ phone, lang }: FloatingWhatsAppProps) {
  const wa = normalizeWaPhone(phone);
  const label = lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat on WhatsApp';

  return (
    <a
      href={`https://wa.me/${wa}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="group fixed bottom-5 left-5 z-40 flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_22px_rgba(37,211,102,0.45)] transition-all duration-200 hover:scale-105 hover:bg-[#1ebe5d] hover:shadow-[0_8px_28px_rgba(37,211,102,0.6)] active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
    >
      {/* Subtle pulse ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/35 animate-ping [animation-duration:2.8s]"
      />

      {/* Crisp WhatsApp logo */}
      <svg
        viewBox="0 0 32 32"
        className="relative h-7 w-7 sm:h-8 sm:w-8 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 3C8.834 3 3 8.833 3 16.004c0 2.292.6 4.53 1.74 6.504L3.02 29l6.652-1.742A12.94 12.94 0 0 0 16.004 29C23.173 29 29 23.173 29 16.004 29 8.833 23.173 3 16.004 3Zm0 23.816c-2.008 0-3.978-.54-5.702-1.56l-.41-.242-3.947 1.034 1.053-3.847-.266-.424a10.764 10.764 0 0 1-1.654-5.773c0-5.96 4.85-10.81 10.926-10.81 2.917 0 5.658 1.136 7.72 3.198a10.84 10.84 0 0 1 3.196 7.612c0 5.96-4.85 10.812-10.916 10.812Zm5.925-8.097c-.324-.162-1.92-.948-2.218-1.056-.298-.108-.514-.162-.73.162-.216.324-.838 1.056-1.028 1.273-.19.216-.38.243-.704.08-.324-.162-1.369-.504-2.607-1.608-.964-.86-1.614-1.922-1.803-2.246-.19-.324-.02-.5.142-.66.146-.145.324-.38.486-.57.162-.19.216-.324.324-.54.108-.216.054-.406-.027-.568-.08-.162-.73-1.76-1-2.41-.263-.633-.53-.547-.73-.557-.19-.01-.406-.012-.622-.012-.216 0-.568.081-.866.406-.298.324-1.136 1.11-1.136 2.707 0 1.596 1.163 3.139 1.325 3.356.162.216 2.288 3.493 5.543 4.898.774.334 1.379.534 1.85.683.778.247 1.485.212 2.044.129.623-.093 1.92-.785 2.19-1.543.27-.758.27-1.408.19-1.543-.08-.135-.297-.216-.621-.378Z" />
      </svg>
    </a>
  );
}
