import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Translations } from '../i18n/translations';

interface OfflineIndicatorProps {
  t: Translations;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ t }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 start-4 z-40 flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3.5 py-2 text-xs font-medium shadow-lg border border-slate-700/40 dark:border-slate-300"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-400 dark:text-amber-600" />
      <span>{t.offline.banner}</span>
    </div>
  );
};
