import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Files,
  MessageSquare,
  Users,
  User as UserIcon,
  LogOut,
  Sparkles
} from 'lucide-react';
import { Workspace } from '../types';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onSelectWorkspace: (ws: Workspace) => void;
  onCreateWorkspace: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onCreateWorkspace
}) => {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout().then(() => {
      window.location.href = '/login';
    });
  };

  const navItems = [
    {
      to: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard'
    },
    {
      to: activeWorkspace ? `/workspace/${activeWorkspace.id}/documents` : '#',
      icon: Files,
      label: 'Documents',
      disabled: !activeWorkspace
    },
    {
      to: activeWorkspace ? `/workspace/${activeWorkspace.id}/chat` : '#',
      icon: MessageSquare,
      label: 'Team Chat',
      disabled: !activeWorkspace
    },
    {
      to: activeWorkspace ? `/workspace/${activeWorkspace.id}/members` : '#',
      icon: Users,
      label: 'Members',
      disabled: !activeWorkspace
    },
    {
      to: '/profile',
      icon: UserIcon,
      label: 'Profile'
    }
  ];

  return (
    <aside className="w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col h-screen shrink-0 overflow-y-auto">
      {/* Brand & Workspace Switcher container */}
      <div className="p-4 flex flex-col gap-4 border-b border-zinc-800 bg-zinc-900/10">
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
          <span className="text-lg font-black tracking-wider text-zinc-100 uppercase">Orbit</span>
          <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold px-1.5 py-0.5 rounded">
            MVP
          </span>
        </div>

        <WorkspaceSwitcher
          workspaces={workspaces}
          activeWorkspace={activeWorkspace}
          onSelectWorkspace={onSelectWorkspace}
          onCreateWorkspace={onCreateWorkspace}
        />
      </div>

      {/* Primary Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          if (item.disabled) {
            return (
              <div
                key={index}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-zinc-600 cursor-not-allowed select-none"
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </div>
            );
          }

          return (
            <NavLink
              key={index}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer info & Logout button */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 hover:border-rose-500 text-rose-400 hover:text-white rounded-lg text-sm font-semibold transition-all shadow-md shadow-rose-950/20"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
