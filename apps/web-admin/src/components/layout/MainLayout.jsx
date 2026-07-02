import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function MainLayout() {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        isExpanded={isSidebarExpanded}
        onToggle={() => setIsSidebarExpanded((prev) => !prev)}
      />

      <main
        className={`
          min-h-screen px-8 py-6 transition-all duration-200 ease-in-out
          ${isSidebarExpanded ? 'ml-64' : 'ml-20'}
        `}
      >
        <Outlet />
      </main>
    </div>
  );
}