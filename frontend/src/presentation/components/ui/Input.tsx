import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  requiredMark,
  error,
  hint,
  leftIcon,
  rightElement,
  className = '',
  id,
  ...rest
}) => {
  const inputId = id || (label ? `field-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#312E81] mb-1.5"
        >
          {label}
          {requiredMark && <span className="text-[#6366F1] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full h-10 rounded-xl border bg-white text-sm text-[#1E1B4B] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#A5B4FC] focus:border-[#6366F1] disabled:bg-slate-50 disabled:text-slate-400 ${
            leftIcon ? 'pl-9' : 'px-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
            error ? 'border-red-400 focus:ring-red-200 focus:border-red-500' : 'border-slate-200'
          } ${className}`}
          {...rest}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  requiredMark,
  error,
  className = '',
  children,
  id,
  ...rest
}) => {
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-[#312E81] mb-1.5"
        >
          {label}
          {requiredMark && <span className="text-[#6366F1] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full h-10 rounded-xl border bg-white px-3 text-sm text-[#1E1B4B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#A5B4FC] focus:border-[#6366F1] ${
          error ? 'border-red-400' : 'border-slate-200'
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
  hint?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  requiredMark,
  error,
  hint,
  className = '',
  id,
  ...rest
}) => {
  const areaId = id || (label ? `area-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={areaId}
          className="block text-xs font-semibold text-[#312E81] mb-1.5"
        >
          {label}
          {requiredMark && <span className="text-[#6366F1] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full rounded-xl border bg-white p-3.5 text-sm text-[#1E1B4B] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#A5B4FC] focus:border-[#6366F1] ${
          error ? 'border-red-400' : 'border-slate-200'
        } ${className}`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
};
