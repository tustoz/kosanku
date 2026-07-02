import React from "react";

const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4">
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <span className="text-3xl font-bold tracking-tight">
          <span className="text-primary">Kosanku</span>
        </span>
        <p className="text-xs text-text-muted mt-1 font-mono uppercase tracking-widest">
          Admin Dashboard
        </p>
      </div>
      {children}
    </div>
  </div>
);

export default AuthLayout;
