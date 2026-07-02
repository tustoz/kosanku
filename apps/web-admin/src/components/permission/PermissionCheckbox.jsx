import React from 'react';

const PermissionCheckbox = ({ permKey, description, checked, onChange }) => (
  <label className="flex items-start gap-3 py-2.5 border-b border-border last:border-0 cursor-pointer group">
    <div className="relative mt-0.5 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(permKey, e.target.checked)}
        className="sr-only"
      />
      <div className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors
        ${checked ? 'bg-primary border-primary' : 'bg-white border-border group-hover:border-primary'}`}>
        {checked && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
    </div>
    <div className="min-w-0">
      <p className="text-xs font-mono font-semibold text-text-primary">{permKey}</p>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  </label>
);

export default PermissionCheckbox;
