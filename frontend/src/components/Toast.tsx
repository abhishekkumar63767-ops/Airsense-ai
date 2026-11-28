import React from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { BellRing, CheckCircle2 } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useAirSense();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xl border border-slate-700/50 dark:border-slate-300 text-sm font-medium transition-opacity duration-200"
    >
      <BellRing size={16} className="text-emerald-400 dark:text-emerald-600 shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
};
