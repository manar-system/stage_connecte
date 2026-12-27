import React from 'react';
import { Card } from './Card';

interface KpiCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  icon: React.ReactNode;
  accent?: 'tint' | 'primary' | 'dark';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  accent = 'tint',
}) => {
  const iconBg =
    accent === 'dark'
      ? 'bg-[#312E81] text-white'
      : accent === 'primary'
        ? 'bg-[#6366F1] text-white'
        : 'bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]/50';

  return (
    <Card padding="md" className="flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-[#312E81] leading-none">{value}</div>
        <div className="text-xs text-slate-400 mt-1.5">{subtitle}</div>
      </div>
    </Card>
  );
};
