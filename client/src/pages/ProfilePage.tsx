import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Workspace, Notification } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { NotificationCenter } from '../components/NotificationCenter';
import { User, Shield, KeyRound, Sparkles, Check } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = 'http://localhost:4000/api';

  useEffect(() => {
    if (!user) return;

    // Load workspaces
    fetch(`${API_URL}/workspaces?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setWorkspaces(data);
        const storedId = sessionStorage.getItem('orbit_active_ws_id');
        const found = data.find((w: Workspace) => w.id === storedId);
        setActiveWorkspace(found || data[0]);
      });

    // Load notifications
    fetch(`${API_URL}/notifications?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data));
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSubmitting(true);

    try {
      await updateProfile(displayName, email);
      setSuccessMsg('Profile information updated successfully!');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAllNotifications = async () => {
    if (!user) return;
    try {
      await fetch(`${API_URL}/notifications/read-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(ws) => {
          setActiveWorkspace(ws);
          sessionStorage.setItem('orbit_active_ws_id', ws.id);
        }}
        onCreateWorkspace={() => navigate('/dashboard')}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar title="My Profile">
          <NotificationCenter notifications={notifications} onMarkAllAsRead={handleMarkAllNotifications} />
        </Navbar>

        <main className="p-6 max-w-4xl mx-auto w-full space-y-6">
          <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-6 relative overflow-hidden shadow-2xl shadow-indigo-500/5">
            <div className="absolute top-0 right-0 h-[100px] w-[200px] bg-indigo-600/5 blur-[50px] rounded-full pointer-events-none" />
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative shrink-0">
                <img
                  src={user?.photoURL}
                  alt={user?.displayName}
                  className="h-20 w-20 rounded-full border border-zinc-800 ring-4 ring-zinc-900"
                />
                <span className="absolute bottom-1 right-1 h-3 w-3 bg-emerald-500 rounded-full ring-2 ring-zinc-950" />
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-xl font-extrabold text-white">{user?.displayName}</h2>
                <p className="text-xs text-zinc-400 mt-1">{user?.email}</p>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[9px] font-bold uppercase tracking-wider mt-2.5">
                  <Shield className="h-3 w-3" />
                  <span>Workspace Member</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden p-6 shadow-xl">
              <h3 className="font-bold text-sm text-zinc-100 mb-4 flex items-center gap-2 pb-2 border-b border-zinc-900">
                <User className="h-4.5 w-4.5 text-zinc-400" />
                <span>Profile Settings</span>
              </h3>

              {successMsg && (
                <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Display Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                  >
                    {submitting ? 'Updating...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            </div>

            <div className="md:col-span-1 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-zinc-100 mb-4 flex items-center gap-2 pb-2 border-b border-zinc-900">
                  <KeyRound className="h-4.5 w-4.5 text-zinc-400" />
                  <span>Security</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                  Credentials are authenticated against Firebase-compatible secure authorization tokens.
                </p>
                <div className="p-3 bg-zinc-900/40 border border-zinc-800 rounded-lg text-[11px] text-zinc-500 leading-relaxed">
                  Authentication is managed directly. Reset passwords securely via the active sign-in portal.
                </div>
              </div>

              <div className="text-[10px] text-indigo-400 font-bold flex items-center gap-1.5 pt-4 border-t border-zinc-900 mt-4">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Active auth channel verified</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
