import React from 'react';

export default function Input({ label, hint, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-[13px] font-semibold text-text-primary">{label}</label>
      )}
      {hint && <p className="text-xs text-text-muted">{hint}</p>}
      <input
        className={`
          h-10 px-[14px] rounded-md border text-sm text-text-primary bg-white
          placeholder:text-text-muted
          focus:outline-none focus:border-primary
          transition-colors duration-150
          ${error ? 'border-status-danger' : 'border-border focus:border-primary'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-xs text-status-danger flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
