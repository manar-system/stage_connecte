import React from 'react';

interface LogoProps {
  inverted?: boolean;
  size?: 'sm' | 'md';
}

export const Logo: React.FC<LogoProps> = ({ inverted = false, size = 'md' }) => {
  const iconBoxSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBoxSize} rounded-lg flex items-center justify-center ${
          inverted ? 'bg-[#6366F1] text-white' : 'bg-[#312E81] text-white'
        } shadow-sm`}
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2.1">
          <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
          <path d="M3 12l9 4.5 9-4.5" />
          <path d="M3 16.5 12 21l9-4.5" />
        </svg>
      </div>
      <span
        className={`${textSize} font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#312E81]'
        }`}
      >
        Stage-Connect
      </span>
    </div>
  );
};
