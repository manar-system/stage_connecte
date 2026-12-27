import React from 'react';
import { AlertCircle, Info } from 'lucide-react';

interface ErrorBannerProps {
  title?: string;
  message: string;
  variant?: 'error' | 'info' | 'warning';
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  title,
  message,
  variant = 'error',
}) => {
  const styles =
    variant === 'error'
      ? 'bg-red-50 border-red-200 text-red-800'
      : variant === 'warning'
        ? 'bg-amber-50 border-amber-200 text-amber-900'
        : 'bg-[#EEF2FF] border-[#A5B4FC] text-[#312E81]';

  const Icon = variant === 'info' ? Info : AlertCircle;

  return (
    <div className={`rounded-xl border px-4 py-3 flex items-start gap-3 text-xs ${styles}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div>
        {title && <div className="font-bold mb-0.5">{title}</div>}
        <div className="leading-relaxed">{message}</div>
      </div>
    </div>
  );
};
