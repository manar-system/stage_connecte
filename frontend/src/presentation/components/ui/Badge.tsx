import React from 'react';

export type BadgeTone = 'dark' | 'primary' | 'tint' | 'neutral' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  dark: 'bg-[#312E81] text-white border border-[#312E81]',
  primary: 'bg-[#6366F1] text-white border border-[#6366F1]',
  tint: 'bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]',
  neutral: 'bg-slate-100 text-slate-600 border border-slate-200',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'tint',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
