import React from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

const VARIANTS = {
  success: { icon: CheckCircle, cls: 'bg-status-success-bg text-status-success border-status-success/20' },
  warning: { icon: AlertTriangle, cls: 'bg-status-warning-bg text-status-warning border-status-warning/20' },
  danger:  { icon: XCircle,      cls: 'bg-status-danger-bg text-status-danger border-status-danger/20' },
  info:    { icon: Info,          cls: 'bg-status-info-bg text-status-info border-status-info/20' },
};

const Alert = ({ variant = 'info', message, className = '' }) => {
  const { icon: Icon, cls } = VARIANTS[variant] || VARIANTS.info;
  return (
    <div className={`flex items-start gap-3 border rounded-lg px-4 py-3 text-sm ${cls} ${className}`}>
      <Icon size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export default Alert;
