import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import PermissionCheckbox from './PermissionCheckbox';

const PermissionModule = ({ moduleName, permissions, userPermissions, onChange }) => {
  const [expanded, setExpanded] = useState(true);
  const activeCount = permissions.filter((p) => userPermissions.includes(p.key)).length;

  return (
    <div className="border border-border rounded-xl overflow-hidden mb-3">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-surface hover:bg-surface/80 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-center gap-3">
          {expanded ? <ChevronDown size={14} className="text-text-muted" /> : <ChevronRight size={14} className="text-text-muted" />}
          <span className="text-xs font-mono font-semibold text-text-muted uppercase tracking-widest">{moduleName}</span>
        </div>
        <span className="text-xs font-semibold text-primary bg-primary-light px-2 py-0.5 rounded-pill">
          {activeCount}/{permissions.length}
        </span>
      </button>

      {expanded && (
        <div className="px-4 py-2 grid grid-cols-2 gap-x-8 bg-surface-raised">
          {permissions.map((perm) => (
            <PermissionCheckbox
              key={perm.key}
              permKey={perm.key}
              description={perm.description_id}
              checked={userPermissions.includes(perm.key)}
              onChange={onChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PermissionModule;
