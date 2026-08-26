import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Workspace, Document, ActivityLog, Notification } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { ActivityFeed } from '../components/ActivityFeed';
import { NotificationCenter } from '../components/NotificationCenter';
import {
  Sparkles,
  Files,
  Users,
  Layout,
  Star,
  ArrowRight,
  BookOpen,
  Trash2
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [membersCount, setMembersCount] = useState(0);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceDesc, setNewWorkspaceDesc] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const API_URL = 'http://localhost:4000/api';

  const loadWorkspaces = () => {
    if (!user) return;
    fetch(`${API_URL}/workspaces?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setWorkspaces(data);
        if (data.length > 0) {
          const storedId = sessionStorage.getItem('orbit_active_ws_id');
          const found = data.find((w: Workspace) => w.id === storedId);
          const active = found || data[0];
          setActiveWorkspace(active);
          sessionStorage.setItem('orbit_active_ws_id', active.id);
        } else {
          setActiveWorkspace(null);
          sessionStorage.removeItem('orbit_active_ws_id');
        }
      });
  };

  useEffect(() => {
    if (!user) return;
    loadWorkspaces();

    // Load notifications
    fetch(`${API_URL}/notifications?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data));

    // Load activities
    fetch(`${API_URL}/notifications/activity?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setActivities(data));
  }, [user]);

  // When active workspace changes, reload documents, and members
  useEffect(() => {
    if (!activeWorkspace) {
      setDocuments([]);
      setMembersCount(0);
      return;
    }

    // Load Documents
    fetch(`${API_URL}/documents?workspaceId=${activeWorkspace.id}`)
      .then((res) => res.json())
      .then((data) => setDocuments(data));

    // Load Members
    fetch(`${API_URL}/workspaces/${activeWorkspace.id}/members`)
      .then((res) => res.json())
      .then((data) => setMembersCount(data.length));
  }, [activeWorkspace]);

  const handleSelectWorkspace = (ws: Workspace) => {
    setActiveWorkspace(ws);
    sessionStorage.setItem('orbit_active_ws_id', ws.id);
  };

  const handleCreateWorkspaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newWorkspaceName.trim()) return;

    try {
      const res = await fetch(`${API_URL}/workspaces`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newWorkspaceName,
          description: newWorkspaceDesc,
          ownerId: user.id
        })
      });
      const data = await res.json();
      if (res.ok) {
        setWorkspaces([...workspaces, data]);
        setActiveWorkspace(data);
        sessionStorage.setItem('orbit_active_ws_id', data.id);
        setNewWorkspaceName('');
        setNewWorkspaceDesc('');
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWorkspace = async (workspaceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;

    const ws = workspaces.find(w => w.id === workspaceId);
    if (!ws) return;

    if (ws.ownerId !== user.id) {
      alert("Only the workspace owner is allowed to delete this workspace.");
      return;
    }

    const confirmText = `Are you sure you want to delete the workspace "${ws.name}"? This action is permanent and will cascade delete all members, documents, messages, activity logs, and notifications.`;
    if (!window.confirm(confirmText)) return;

    setDeletingId(workspaceId);
    try {
      const res = await fetch(`${API_URL}/workspaces/${workspaceId}?userId=${user.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok) {
        // Remove workspace from frontend without full page refresh
        const updated = workspaces.filter(w => w.id !== workspaceId);
        setWorkspaces(updated);

        // Switch active workspace if the current one was deleted
        if (activeWorkspace?.id === workspaceId) {
          if (updated.length > 0) {
            setActiveWorkspace(updated[0]);
            sessionStorage.setItem('orbit_active_ws_id', updated[0].id);
          } else {
            setActiveWorkspace(null);
            sessionStorage.removeItem('orbit_active_ws_id');
          }
        }
      } else {
        alert(data.error || "Failed to delete workspace.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred deleting workspace.");
    } finally {
      setDeletingId(null);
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

  const totalDocuments = documents.length;
  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
        onCreateWorkspace={() => setShowCreateModal(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar title="Dashboard">
          <NotificationCenter notifications={notifications} onMarkAllAsRead={handleMarkAllNotifications} />
        </Navbar>

        <main className="p-6 max-w-7xl mx-auto w-full space-y-6">
          {/* Welcome Card */}
          <div className="relative border border-zinc-800 bg-zinc-950 rounded-2xl p-6 overflow-hidden shadow-2xl shadow-indigo-500/5">
            <div className="absolute top-0 right-0 h-[150px] w-[250px] bg-indigo-600/5 blur-[50px] rounded-full pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-semibold mb-3">
                  <Sparkles className="h-3 w-3" />
                  <span>Real-time Sync Node Ready</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black text-white">
                  Welcome back, {user?.displayName || 'Collaborator'}!
                </h2>
                <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                  Collaborate in real-time on docs, chat instantly, and manage workspaces efficiently. You are currently viewed inside{' '}
                  <strong className="text-zinc-200">{activeWorkspace?.name || 'no workspace active'}</strong>.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {activeWorkspace && (
                  <button
                    onClick={() => navigate(`/workspace/${activeWorkspace?.id}/documents`)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-500/10 border border-indigo-500/30 flex items-center gap-1.5"
                  >
                    <span>Go to Documents</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Workspaces List / Dashboard UI with Delete Workspace Options */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
              <Layout className="h-4.5 w-4.5 text-indigo-400" />
              <span>Workspace Administration Hub ({workspaces.length})</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {workspaces.map((ws) => {
                const isOwner = ws.ownerId === user?.id;
                return (
                  <div
                    key={ws.id}
                    onClick={() => handleSelectWorkspace(ws)}
                    className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between h-40 group relative ${
                      activeWorkspace?.id === ws.id
                        ? 'bg-zinc-900/40 border-indigo-500 shadow-xl'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0">
                            {ws.name.substring(0, 2).toUpperCase()}
                          </div>
                          <h4 className="font-bold text-sm text-zinc-100 truncate">{ws.name}</h4>
                        </div>

                        {/* Visible Delete Workspace button for Workspace Owner */}
                        {isOwner && (
                          <button
                            onClick={(e) => handleDeleteWorkspace(ws.id, e)}
                            disabled={deletingId === ws.id}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
                            title="Delete Workspace (Cascade Cleanup)"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
                        {ws.description || "No description provided."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-zinc-500 border-t border-zinc-900 pt-3.5 mt-3">
                      <span>Owner: {isOwner ? "You (Admin)" : "Peer Member"}</span>
                      <span className="flex items-center gap-1 font-semibold text-indigo-400">
                        <span>Activate Workspace</span>
                        <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl shadow-xl flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Layout className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Total Workspaces</span>
                <span className="text-xl font-extrabold text-white mt-0.5 block">{workspaces.length}</span>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl shadow-xl flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Files className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Documents Created</span>
                <span className="text-xl font-extrabold text-white mt-0.5 block">{totalDocuments}</span>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl shadow-xl flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Active Members</span>
                <span className="text-xl font-extrabold text-white mt-0.5 block">{membersCount}</span>
              </div>
            </div>
          </div>

          {/* Core Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Documents */}
            <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between">
              <div>
                <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-400" />
                    <h3 className="font-bold text-sm text-zinc-100">Recent Workspace Documents</h3>
                  </div>
                  {activeWorkspace && (
                    <button
                      onClick={() => navigate(`/workspace/${activeWorkspace?.id}/documents`)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
                    >
                      View All
                    </button>
                  )}
                </div>

                <div className="divide-y divide-zinc-900 p-2">
                  {!activeWorkspace ? (
                    <div className="p-12 text-center text-zinc-500 text-xs">
                      No active workspace selected. Switch workspace to load recent documents.
                    </div>
                  ) : recentDocs.length === 0 ? (
                    <div className="p-12 text-center text-zinc-500 text-xs">
                      No documents created in this workspace yet.
                    </div>
                  ) : (
                    recentDocs.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => navigate(`/workspace/${activeWorkspace?.id}/document/${doc.id}`)}
                        className="p-3.5 hover:bg-zinc-900/40 rounded-lg transition-all flex items-center justify-between cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-8 w-8 rounded bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-indigo-600 transition-all shrink-0">
                            <Files className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-zinc-200 group-hover:text-white transition-colors truncate">
                              {doc.title}
                            </h4>
                            <p className="text-[10px] text-zinc-500 mt-0.5 truncate">
                              Updated {new Date(doc.updatedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {doc.favorite && <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {activeWorkspace && (
                <div className="p-4 bg-zinc-900/10 border-t border-zinc-900 flex justify-end">
                  <button
                    onClick={() => navigate(`/workspace/${activeWorkspace.id}/documents`)}
                    className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-semibold"
                  >
                    <span>Manage Document Files</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Recent Activity Feed */}
            <div className="lg:col-span-1">
              <ActivityFeed activities={activities} />
            </div>
          </div>
        </main>
      </div>

      {/* Create Workspace Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-md w-full p-6 relative z-10 shadow-2xl">
            <h3 className="text-lg font-bold text-zinc-100 mb-1">Create Workspace</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Organize campaigns, teams, or software specifications inside dynamic isolated workspace containers.
            </p>

            <form onSubmit={handleCreateWorkspaceSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Workspace Name</label>
                <input
                  type="text"
                  required
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="Marketing Strategy Q3"
                  className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all placeholder:text-zinc-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={newWorkspaceDesc}
                  onChange={(e) => setNewWorkspaceDesc(e.target.value)}
                  placeholder="Describe your workspace scope..."
                  rows={3}
                  className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all placeholder:text-zinc-600 resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-xl text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
