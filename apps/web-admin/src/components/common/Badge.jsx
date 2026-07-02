import React from 'react';

const styles = {
  success: 'text-status-success bg-status-success-bg',
  warning: 'text-status-warning bg-status-warning-bg',
  danger: 'text-status-danger bg-status-danger-bg',
  info: 'text-status-info bg-status-info-bg',
  default: 'text-text-secondary bg-surface',
  primary: 'text-primary bg-primary-light',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`
        inline-flex items-center px-[10px] py-1 rounded-pill
        text-xs font-semibold whitespace-nowrap
        ${styles[variant]} ${className}
      `}
    >
      {children}
    </span>
  );
}
