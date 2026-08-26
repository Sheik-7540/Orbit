import React from 'react';
import { WorkspacePresence } from '../types';

interface OnlineUsersPanelProps {
  onlineUsers: WorkspacePresence[];
}

export const OnlineUsersPanel: React.FC<OnlineUsersPanelProps> = ({ onlineUsers }) => {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl p-4">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800">
        <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-wider">
          Online Presence
        </h3>
        <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full">
          {onlineUsers.length} online
        </span>
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {onlineUsers.length === 0 ? (
          <p className="text-xs text-zinc-500 italic">No members currently active</p>
        ) : (
          onlineUsers.map((user) => (
            <div key={user.userId} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="h-7 w-7 rounded-full border border-zinc-800"
                  />
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-zinc-950" />
                </div>
                <span className="text-xs font-semibold text-zinc-300 truncate">
                  {user.displayName}
                </span>
              </div>
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
