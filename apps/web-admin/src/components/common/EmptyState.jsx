import React from 'react';

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    {Icon && (
      <div className="h-14 w-14 rounded-full bg-primary-light flex items-center justify-center mb-4">
        <Icon size={24} className="text-primary" />
      </div>
    )}
    <h3 className="text-sm font-semibold text-text-primary mb-1">{title}</h3>
    {description && <p className="text-sm text-text-muted max-w-[280px] mb-4">{description}</p>}
    {action}
  </div>
);

export default EmptyState;
