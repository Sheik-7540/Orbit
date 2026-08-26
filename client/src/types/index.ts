export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string;
  color: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  description: string;
  createdAt: string;
}

export interface Member {
  userId: string;
  role: 'owner' | 'member';
  joinedAt: string;
  displayName: string;
  email: string;
  photoURL: string;
  color: string;
}

export interface Document {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  createdBy: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  lastEditedBy: string;
}

export interface DocumentEdit {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  userColor: string;
  editedAt: string;
  summary: string;
}

export interface Message {
  id: string;
  workspaceId: string;
  senderId: string;
  senderName: string;
  senderPhoto: string;
  senderColor: string;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  workspaceId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  type: 'document_created' | 'document_edited' | 'member_joined' | 'message_sent';
  action: string;
  timestamp: string;
}

export interface WorkspacePresence {
  socketId: string;
  userId: string;
  displayName: string;
  color: string;
  photoURL: string;
  status: 'online' | 'offline';
}

export interface DocCollaborator {
  socketId: string;
  userId: string;
  displayName: string;
  color: string;
  photoURL: string;
  isEditing: boolean;
}
