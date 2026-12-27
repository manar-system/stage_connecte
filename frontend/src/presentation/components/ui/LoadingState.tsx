import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Chargement en cours…',
}) => (
  <div className="flex flex-col items-center justify-center py-16 text-[#312E81]">
    <Loader2 className="w-7 h-7 animate-spin text-[#6366F1] mb-3" />
    <span className="text-sm font-medium text-slate-600">{label}</span>
  </div>
);
