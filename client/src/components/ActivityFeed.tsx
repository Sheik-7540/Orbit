import React from 'react';
import { Sparkles, Clock } from 'lucide-react';
import { ActivityLog } from '../types';

interface ActivityFeedProps {
  activities: ActivityLog[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-indigo-400" />
        <h3 className="font-bold text-sm text-zinc-100">Workspace Activity Feed</h3>
      </div>
      <div className="divide-y divide-zinc-900 max-h-96 overflow-y-auto">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            No recent activity recorded inside this workspace yet.
          </div>
        ) : (
          activities.map((act) => (
            <div key={act.id} className="p-4 hover:bg-zinc-900/25 transition-all flex items-start gap-3">
              <img
                src={act.userPhoto}
                alt={act.userName}
                className="h-8 w-8 rounded-full border border-zinc-800"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-zinc-300">
                  <span className="font-semibold text-zinc-100">{act.userName}</span>{' '}
                  <span className="text-zinc-400">{act.action}</span>
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 mt-1">
                  <Clock className="h-3 w-3" />
                  <span>
                    {new Date(act.timestamp).toLocaleDateString()} at{' '}
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
