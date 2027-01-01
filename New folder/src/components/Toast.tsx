import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[150] -translate-x-1/2 animate-fade-up"
    >
      <div className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap">
        <Check className="h-4 w-4 text-sky-400 dark:text-sky-600 shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
}
