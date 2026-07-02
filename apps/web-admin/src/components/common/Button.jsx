import React from 'react';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:scale-97',
  secondary: 'bg-transparent border border-border text-text-primary hover:bg-surface',
  ghost: 'bg-transparent text-primary hover:bg-primary-light',
  danger: 'bg-status-danger text-white hover:bg-red-700 active:scale-97',
};

const sizes = {
  sm: 'h-8 px-[14px] text-xs font-semibold',
  md: 'h-10 px-5 text-[13px] font-semibold',
  lg: 'h-12 px-6 text-sm font-semibold',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon: Icon,
  ...props
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 rounded-md
        transition-all duration-150
        disabled:opacity-40 disabled:cursor-not-allowed
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : Icon ? (
        <Icon size={16} />
      ) : null}
      {children}
    </button>
  );
}
