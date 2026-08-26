import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Workspace, Document, Notification, DocCollaborator } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { RichTextEditor } from '../components/RichTextEditor';
import { NotificationCenter } from '../components/NotificationCenter';
import {
  ArrowLeft,
  FileText,
  Star,
  History
} from 'lucide-react';

export const DocumentEditorPage: React.FC = () => {
  const { workspaceId, documentId } = useParams<{ workspaceId: string; documentId: string }>();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [document, setDocument] = useState<Document | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [collaborators, setCollaborators] = useState<DocCollaborator[]>([]);

  // Local state for syncing TipTap content
  const [editorContent, setEditorContent] = useState('');
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'synced'>('synced');

  const API_URL = 'http://localhost:4000/api';

  useEffect(() => {
    if (!user) return;

    // Load workspaces
    fetch(`${API_URL}/workspaces?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setWorkspaces(data);
        const current = data.find((w: Workspace) => w.id === workspaceId);
        if (current) setActiveWorkspace(current);
      });

    // Load notifications
    fetch(`${API_URL}/notifications?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data));
  }, [user, workspaceId]);

  // Load document content
  useEffect(() => {
    if (!documentId) return;

    fetch(`${API_URL}/documents/${documentId}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setDocument(data);
        setEditorContent(data.content || '');
      })
      .catch(() => navigate(`/workspace/${workspaceId}/documents`));

    // Load history log
    fetch(`${API_URL}/documents/${documentId}/history`)
      .then((res) => res.json())
      .then((data) => setHistoryItems(data));
  }, [documentId, workspaceId, navigate]);

  // Handle Socket.io editing room connection & synchronization
  useEffect(() => {
    if (!socket || !documentId || !user) return;

    // Join room
    socket.emit('join-document', {
      documentId,
      userId: user.id,
      displayName: user.displayName,
      color: user.color,
      photoURL: user.photoURL
    });

    // Receive document text content sync from other collaborators
    socket.on('document-sync', ({ content }) => {
      setEditorContent(content);
      setSaveStatus('synced');
    });

    // Receive active collaborators in this document
    socket.on('document-collaborators', (collabs: DocCollaborator[]) => {
      setCollaborators(collabs);
    });

    return () => {
      socket.off('document-sync');
      socket.off('document-collaborators');
    };
  }, [socket, documentId, user]);

  const handleEditorContentChange = (newHtml: string) => {
    setEditorContent(newHtml);
    setSaveStatus('saving');

    if (socket && documentId && user) {
      // Broadcast content to all other room participants
      socket.emit('document-change', {
        documentId,
        content: newHtml,
        updatedBy: user.id
      });

      // Show typing indicator
      socket.emit('document-typing', {
        documentId,
        userId: user.id,
        isEditing: true
      });

      // Clear typing indicator after typing stop timeout
      const typingTimeout = (window as any).typingTimeout;
      if (typingTimeout) clearTimeout(typingTimeout);
      (window as any).typingTimeout = setTimeout(() => {
        socket.emit('document-typing', {
          documentId,
          userId: user.id,
          isEditing: false
        });
        setSaveStatus('saved');
      }, 1500);
    }
  };

  const handleToggleFavorite = async () => {
    if (!document) return;
    try {
      const res = await fetch(`${API_URL}/documents/${document.id}/favorite`, { method: 'POST' });
      const updated = await res.json();
      if (res.ok) {
        setDocument(updated);
      }
    } catch (err) {
      console.error(err);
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

  const typingUsers = collaborators.filter((c) => c.isEditing && c.userId !== user?.id);

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(ws) => navigate(`/workspace/${ws.id}/documents`)}
        onCreateWorkspace={() => navigate('/dashboard')}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar title={document ? document.title : 'Loading Document...'}>
          <NotificationCenter notifications={notifications} onMarkAllAsRead={handleMarkAllNotifications} />
        </Navbar>

        <main className="p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-4">
            {/* Document Header Nav & Presence Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate(`/workspace/${workspaceId}/documents`)}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">
                      Workspace Docs
                    </span>
                    <span className="h-1 w-1 bg-zinc-700 rounded-full" />
                    <span className="text-xs text-indigo-400 font-semibold">
                      {saveStatus === 'saving' ? 'Saving changes...' : saveStatus === 'saved' ? 'Saved to local cloud' : 'All changes synced'}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2 mt-0.5">
                    <FileText className="h-4 w-4 text-zinc-400" />
                    <span>{document?.title}</span>
                  </h2>
                </div>
              </div>

              {/* Collaborators Active Indicator */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-1.5 overflow-hidden">
                  {collaborators.map((c) => (
                    <img
                      key={c.userId}
                      src={c.photoURL}
                      alt={c.displayName}
                      className={`h-7.5 w-7.5 rounded-full ring-2 shrink-0 ${
                        c.isEditing ? 'ring-emerald-500 ring-offset-1 ring-offset-zinc-950' : 'ring-zinc-900'
                      }`}
                      title={c.isEditing ? `${c.displayName} is editing` : c.displayName}
                    />
                  ))}
                </div>

                {typingUsers.length > 0 && (
                  <span className="text-xs text-emerald-400 font-semibold animate-pulse shrink-0">
                    {typingUsers[0].displayName} is editing...
                  </span>
                )}

                <button
                  onClick={handleToggleFavorite}
                  className={`p-2 rounded-lg border transition-colors ${
                    document?.favorite
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 hover:bg-amber-500/20'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                  }`}
                  title={document?.favorite ? 'Remove from favorites' : 'Mark as favorite'}
                >
                  <Star className={`h-4.5 w-4.5 ${document?.favorite ? 'fill-amber-500' : ''}`} />
                </button>
              </div>
            </div>

            {/* Rich Editor Integration */}
            <RichTextEditor content={editorContent} onChange={handleEditorContentChange} />
          </div>

          {/* Right Panel - History logs or details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between min-h-[300px]">
              <div>
                <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-800 flex items-center justify-between">
                  <span>Document History</span>
                  <History className="h-3.5 w-3.5 text-zinc-500" />
                </h3>

                <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                  {historyItems.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic">No revisions tracked yet</p>
                  ) : (
                    historyItems.map((item) => (
                      <div key={item.id} className="flex gap-2.5 items-start">
                        <img
                          src={item.userPhoto}
                          alt={item.userName}
                          className="h-6.5 w-6.5 rounded-full border border-zinc-800 mt-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-zinc-300">
                            <strong className="text-zinc-100 font-semibold">{item.userName}</strong>
                          </p>
                          <p className="text-[10px] text-zinc-500 italic leading-relaxed mt-0.5">
                            "{item.summary}"
                          </p>
                          <span className="text-[9px] text-zinc-500 block mt-1">
                            {new Date(item.editedAt).toLocaleDateString()} at{' '}
                            {new Date(item.editedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-3 mt-4 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] text-zinc-400 font-semibold">Real-time room syncing active</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
