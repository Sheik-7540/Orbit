import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950/40 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-zinc-100 tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        {children}
        {user && (
          <div className="flex items-center gap-3 bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 py-1.5 pl-2.5 pr-3.5 rounded-full transition-all cursor-pointer">
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="h-6 w-6 rounded-full ring-1 ring-zinc-700 shrink-0"
            />
            <span className="text-xs font-semibold text-zinc-300 max-w-[100px] truncate">
              {user.displayName}
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
