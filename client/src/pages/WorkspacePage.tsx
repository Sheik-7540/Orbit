import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Workspace, Document, Notification, Member, WorkspacePresence } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { DocumentCard } from '../components/DocumentCard';
import { OnlineUsersPanel } from '../components/OnlineUsersPanel';
import { NotificationCenter } from '../components/NotificationCenter';
import {
  Files,
  Plus,
  Search,
  Mail,
  PlusCircle
} from 'lucide-react';

export const WorkspacePage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [presence, setPresence] = useState<WorkspacePresence[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal / Invite States
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const [showDocModal, setShowDocModal] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');

  const API_URL = 'http://localhost:4000/api';

  useEffect(() => {
    if (!user) return;

    // Load workspaces
    fetch(`${API_URL}/workspaces?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setWorkspaces(data);
        const current = data.find((w: Workspace) => w.id === workspaceId);
        if (current) {
          setActiveWorkspace(current);
          sessionStorage.setItem('orbit_active_ws_id', current.id);
        }
      });

    // Load notifications
    fetch(`${API_URL}/notifications?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data));
  }, [user, workspaceId]);

  // Load detailed documents and members
  useEffect(() => {
    if (!workspaceId) return;

    fetch(`${API_URL}/documents?workspaceId=${workspaceId}`)
      .then((res) => res.json())
      .then((data) => setDocuments(data));

    fetch(`${API_URL}/workspaces/${workspaceId}/members`)
      .then((res) => res.json())
      .then((data) => setMembers(data));
  }, [workspaceId]);

  // Handle workspace presence over WebSockets
  useEffect(() => {
    if (!socket || !workspaceId || !user) return;

    // Join room workspace
    socket.emit('join-workspace', {
      workspaceId,
      userId: user.id,
      displayName: user.displayName,
      color: user.color,
      photoURL: user.photoURL
    });

    socket.on('workspace-presence', (activePresences: WorkspacePresence[]) => {
      setPresence(activePresences);
    });

    return () => {
      socket.off('workspace-presence');
    };
  }, [socket, workspaceId, user]);

  const handleSelectWorkspace = (ws: Workspace) => {
    navigate(`/workspace/${ws.id}/documents`);
  };

  const handleCreateDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !workspaceId || !newDocTitle.trim()) return;

    try {
      const res = await fetch(`${API_URL}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newDocTitle,
          workspaceId,
          createdBy: user.id
        })
      });
      const data = await res.json();
      if (res.ok) {
        setDocuments([data, ...documents]);
        setNewDocTitle('');
        setShowDocModal(false);
        // Navigate straight to the editor
        navigate(`/workspace/${workspaceId}/document/${data.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!window.confirm('Are you sure you want to delete this document? All real-time collaborators will lose their draft.')) return;
    try {
      const res = await fetch(`${API_URL}/documents/${docId}`, { method: 'DELETE' });
      if (res.ok) {
        setDocuments(documents.filter((doc) => doc.id !== docId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavorite = async (docId: string) => {
    try {
      const res = await fetch(`${API_URL}/documents/${docId}/favorite`, { method: 'POST' });
      const updated = await res.json();
      if (res.ok) {
        setDocuments(documents.map((doc) => (doc.id === docId ? updated : doc)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');
    if (!inviteEmail.trim()) return;

    try {
      const res = await fetch(`${API_URL}/workspaces/${workspaceId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail })
      });
      const data = await res.json();
      if (!res.ok) {
        setInviteError(data.error || 'Failed to invite user.');
      } else {
        setInviteSuccess('Member added to workspace successfully!');
        setInviteEmail('');
        // Reload workspace members
        fetch(`${API_URL}/workspaces/${workspaceId}/members`)
          .then((r) => r.json())
          .then((mList) => setMembers(mList));
      }
    } catch (err) {
      setInviteError('Internal server issue.');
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

  const filteredDocs = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
        onCreateWorkspace={() => navigate('/dashboard')}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar title={activeWorkspace ? activeWorkspace.name : 'Workspace'}>
          <NotificationCenter notifications={notifications} onMarkAllAsRead={handleMarkAllNotifications} />
        </Navbar>

        <main className="p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {/* Search & Actions Header */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter documents..."
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-xs text-zinc-200 rounded-lg pl-10 pr-4 py-2.5 outline-none transition-colors placeholder:text-zinc-600"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Invite Team</span>
                </button>
                <button
                  onClick={() => setShowDocModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 border border-indigo-500/30 flex items-center gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Document</span>
                </button>
              </div>
            </div>

            {/* Documents List */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Files className="h-4 w-4 text-indigo-400" />
                <h3 className="font-bold text-sm text-zinc-100">Workspace Files ({filteredDocs.length})</h3>
              </div>

              {filteredDocs.length === 0 ? (
                <div className="p-16 border border-zinc-850 bg-zinc-900/10 rounded-2xl text-center">
                  <p className="text-sm text-zinc-500">No documents found in this workspace scope.</p>
                  <button
                    onClick={() => setShowDocModal(true)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Create a new document</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-200">
                  {filteredDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      onOpen={(id) => navigate(`/workspace/${workspaceId}/document/${id}`)}
                      onDelete={handleDeleteDocument}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel presence and workspace members */}
          <div className="lg:col-span-1 space-y-6">
            <OnlineUsersPanel onlineUsers={presence} />

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden p-4 shadow-xl">
              <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-3 pb-2 border-b border-zinc-800">
                Workspace Members ({members.length})
              </h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {members.map((mem) => (
                  <div key={mem.userId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={mem.photoURL}
                        alt={mem.displayName}
                        className="h-7 w-7 rounded-full border border-zinc-800"
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-zinc-200 block truncate">
                          {mem.displayName}
                        </span>
                        <span className="text-[9px] text-zinc-500 block truncate">{mem.email}</span>
                      </div>
                    </div>
                    <span className="text-[9px] bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono px-1.5 py-0.5 rounded uppercase">
                      {mem.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Create Document Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm" onClick={() => setShowDocModal(false)} />
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 relative z-10 shadow-2xl">
            <h3 className="text-lg font-bold text-zinc-100 mb-1">Create Document</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Open a dynamic text space inside this workspace context.
            </p>

            <form onSubmit={handleCreateDocumentSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Document Title</label>
                <input
                  type="text"
                  required
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  placeholder="Design Specification v2"
                  className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all placeholder:text-zinc-600"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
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

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm" onClick={() => setShowInviteModal(false)} />
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 relative z-10 shadow-2xl">
            <h3 className="text-lg font-bold text-zinc-100 mb-1">Invite Workspace Member</h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Add user records by email to collaborate on documents and chat instantly.
            </p>

            {inviteError && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl">
                {inviteError}
              </div>
            )}
            {inviteSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl">
                {inviteSuccess}
              </div>
            )}

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Member Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="sophia@orbit.com"
                  className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-xs text-zinc-200 rounded-xl px-3.5 py-3 outline-none transition-all placeholder:text-zinc-600"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteError('');
                    setInviteSuccess('');
                  }}
                  className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-xl text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20"
                >
                  Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
