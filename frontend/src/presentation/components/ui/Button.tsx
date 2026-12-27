import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dark';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#6366F1] text-white hover:bg-[#4F46E5] focus-visible:ring-[#A5B4FC] shadow-sm',
  dark:
    'bg-[#312E81] text-white hover:bg-[#252266] focus-visible:ring-[#A5B4FC] shadow-sm',
  secondary:
    'bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]/60 hover:bg-[#E0E7FF] focus-visible:ring-[#A5B4FC]',
  outline:
    'bg-white text-[#312E81] border border-[#CBD5E1] hover:border-[#A5B4FC] hover:bg-[#EEF2FF]/60 focus-visible:ring-[#A5B4FC]',
  ghost:
    'bg-transparent text-[#312E81] hover:bg-[#EEF2FF] focus-visible:ring-[#A5B4FC]',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] focus-visible:ring-red-300 shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  className = '',
  children,
  ...rest
}) => {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
};
