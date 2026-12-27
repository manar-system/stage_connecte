import React from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <Card className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center mb-4 border border-[#A5B4FC]/50">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[#312E81]">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
};
