import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Workspace, Message, Notification, WorkspacePresence } from '../types';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { ChatWindow } from '../components/ChatWindow';
import { OnlineUsersPanel } from '../components/OnlineUsersPanel';
import { NotificationCenter } from '../components/NotificationCenter';

export const TeamChatPage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [presence, setPresence] = useState<WorkspacePresence[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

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

  // Load chat messages
  useEffect(() => {
    if (!workspaceId) return;

    fetch(`${API_URL}/messages?workspaceId=${workspaceId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data));
  }, [workspaceId]);

  // Handle Socket Room Presence & Message receiving
  useEffect(() => {
    if (!socket || !workspaceId || !user) return;

    // Join workspace room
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

    socket.on('receive-message', (msg: Message) => {
      // Append if matches active workspace ID
      if (msg.workspaceId === workspaceId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.off('workspace-presence');
      socket.off('receive-message');
    };
  }, [socket, workspaceId, user]);

  const handleSendMessage = (text: string) => {
    if (!socket || !user || !workspaceId) return;

    const msgData: Message = {
      id: `msg-${Date.now()}`,
      workspaceId,
      senderId: user.id,
      senderName: user.displayName,
      senderPhoto: user.photoURL,
      senderColor: user.color,
      text,
      timestamp: new Date().toISOString()
    };

    // Emit via Socket
    socket.emit('send-message', msgData);

    // Locally append message immediately for optimistic UI rendering
    setMessages((prev) => [...prev, msgData]);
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
        onSelectWorkspace={(ws) => navigate(`/workspace/${ws.id}/chat`)}
        onCreateWorkspace={() => navigate('/dashboard')}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar title={activeWorkspace ? `${activeWorkspace.name} Chat` : 'Team Chat'}>
          <NotificationCenter notifications={notifications} onMarkAllAsRead={handleMarkAllNotifications} />
        </Navbar>

        <main className="p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <ChatWindow
              messages={messages}
              currentUserId={user?.id || ''}
              onSendMessage={handleSendMessage}
            />
          </div>

          <div className="lg:col-span-1">
            <OnlineUsersPanel onlineUsers={presence} />
          </div>
        </main>
      </div>
    </div>
  );
};
