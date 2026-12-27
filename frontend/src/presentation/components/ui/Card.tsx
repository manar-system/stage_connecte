import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tinted?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  tinted = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={`rounded-2xl border ${
        tinted
          ? 'bg-[#EEF2FF] border-[#A5B4FC]/60'
          : 'bg-white border-slate-200/80 shadow-[0_1px_3px_rgba(49,46,129,0.04)]'
      } ${PADDING_CLASSES[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
