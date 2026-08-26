import React, { useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { Workspace } from '../types';

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onSelectWorkspace: (ws: Workspace) => void;
  onCreateWorkspace: () => void;
}

export const WorkspaceSwitcher: React.FC<WorkspaceSwitcherProps> = ({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onCreateWorkspace
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 bg-zinc-900/80 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-all text-left group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20 shrink-0">
            {activeWorkspace ? activeWorkspace.name.substring(0, 2).toUpperCase() : 'OB'}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-zinc-100 truncate">
              {activeWorkspace ? activeWorkspace.name : 'Select Workspace'}
            </h4>
            <p className="text-xs text-zinc-400 truncate">
              {activeWorkspace ? `${activeWorkspace.slug}.orbit.com` : 'No workspace active'}
            </p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 text-zinc-400 group-hover:text-zinc-200 transition-colors shrink-0 ml-2" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-72 overflow-y-auto">
            <div className="text-xs font-semibold text-zinc-500 px-3 py-1.5 uppercase tracking-wider">
              Workspaces ({workspaces.length})
            </div>
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => {
                  onSelectWorkspace(ws);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors mt-1 ${
                  activeWorkspace?.id === ws.id
                    ? 'bg-indigo-600/10 text-indigo-400 font-medium border border-indigo-500/20'
                    : 'text-zinc-300 hover:bg-zinc-900 border border-transparent hover:border-zinc-800'
                }`}
              >
                <div className="h-6 w-6 rounded bg-zinc-800 text-zinc-200 flex items-center justify-center font-bold text-xs shrink-0">
                  {ws.name.substring(0, 2).toUpperCase()}
                </div>
                <span className="truncate">{ws.name}</span>
              </button>
            ))}

            <div className="border-t border-zinc-800 my-1.5 pt-1.5">
              <button
                onClick={() => {
                  onCreateWorkspace();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-indigo-400 hover:bg-indigo-600/10 hover:text-indigo-300 transition-colors text-left font-medium"
              >
                <Plus className="h-4 w-4" />
                <span>Create workspace</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
