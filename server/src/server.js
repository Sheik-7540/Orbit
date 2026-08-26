const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { db, getCollection, getDocumentById, updateDocument, createDocument } = require('./db');

const authRoutes = require('./routes/auth');
const workspacesRoutes = require('./routes/workspaces');
const documentsRoutes = require('./routes/documents');
const messagesRoutes = require('./routes/messages');
const usersRoutes = require('./routes/users');
const notificationsRoutes = require('./routes/notifications');

const app = express();
app.use(cors());
app.use(express.json());

// Bind REST routes
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspacesRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/notifications', notificationsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Create Server
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Multi-room active presence / collaborators dictionary:
// For document rooms: docId -> [ { socketId, userId, displayName, color, photoURL, isEditing } ]
// For workspace rooms: wsId -> [ { socketId, userId, displayName, color, photoURL, status } ]
const documentCollaborators = {};
const workspaceCollaborators = {};

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // 1. Join Workspace Room
  socket.on('join-workspace', ({ workspaceId, userId, displayName, color, photoURL }) => {
    socket.join(`workspace:${workspaceId}`);
    socket.workspaceId = workspaceId;
    socket.userId = userId;

    if (!workspaceCollaborators[workspaceId]) {
      workspaceCollaborators[workspaceId] = [];
    }

    // Add if not already present with same user ID (or overwrite socket)
    const index = workspaceCollaborators[workspaceId].findIndex(c => c.userId === userId);
    const userInfo = { socketId: socket.id, userId, displayName, color, photoURL, status: 'online' };
    if (index === -1) {
      workspaceCollaborators[workspaceId].push(userInfo);
    } else {
      workspaceCollaborators[workspaceId][index] = userInfo;
    }

    // Broadcast updated member list to room
    io.to(`workspace:${workspaceId}`).emit('workspace-presence', workspaceCollaborators[workspaceId]);
    console.log(`User ${displayName} joined workspace:${workspaceId}`);
  });

  // 2. Join Document Room (for collaboration / editing)
  socket.on('join-document', ({ documentId, userId, displayName, color, photoURL }) => {
    socket.join(`document:${documentId}`);
    socket.documentId = documentId;
    socket.userId = userId;

    if (!documentCollaborators[documentId]) {
      documentCollaborators[documentId] = [];
    }

    const index = documentCollaborators[documentId].findIndex(c => c.userId === userId);
    const userInfo = { socketId: socket.id, userId, displayName, color, photoURL, isEditing: false };
    if (index === -1) {
      documentCollaborators[documentId].push(userInfo);
    } else {
      documentCollaborators[documentId][index] = userInfo;
    }

    // Broadcast current collaborators in document
    io.to(`document:${documentId}`).emit('document-collaborators', documentCollaborators[documentId]);
    console.log(`User ${displayName} opened document:${documentId}`);
  });

  // 3. Document Text Synchronizer / Update (Simple realtime sync fallback without heavy CRDTs)
  socket.on('document-change', ({ documentId, content, updatedBy }) => {
    // Overwrite database record
    const doc = getDocumentById('documents', documentId);
    if (doc) {
      updateDocument('documents', documentId, { content, lastEditedBy: updatedBy });
    }
    // Broadcast text content to everyone in the document room except sender
    socket.to(`document:${documentId}`).emit('document-sync', { content, updatedBy });
  });

  // 4. Document Typing / Cursor Sync (isEditing indicator)
  socket.on('document-typing', ({ documentId, userId, isEditing }) => {
    if (documentCollaborators[documentId]) {
      const coll = documentCollaborators[documentId].find(c => c.userId === userId);
      if (coll) {
        coll.isEditing = isEditing;
      }
      io.to(`document:${documentId}`).emit('document-collaborators', documentCollaborators[documentId]);
    }
  });

  // 5. Send Team Message inside Socket Room
  socket.on('send-message', (msgData) => {
    // msgData contains { id, workspaceId, senderId, senderName, senderPhoto, senderColor, text, timestamp }
    // Store in mock db
    db.messages.push(msgData);

    // Broadcast to everyone in workspace room
    io.to(`workspace:${msgData.workspaceId}`).emit('receive-message', msgData);

    // Log Activity
    const user = getDocumentById('users', msgData.senderId);
    createDocument('activityLogs', {
      workspaceId: msgData.workspaceId,
      userId: msgData.senderId,
      userName: msgData.senderName,
      userPhoto: msgData.senderPhoto,
      type: 'message_sent',
      action: `posted in team chat`,
      timestamp: new Date().toISOString()
    });
  });

  // 6. Handle Disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);

    // Clean up document collaborators
    for (const docId in documentCollaborators) {
      const originalLen = documentCollaborators[docId].length;
      documentCollaborators[docId] = documentCollaborators[docId].filter(c => c.socketId !== socket.id);
      if (documentCollaborators[docId].length !== originalLen) {
        io.to(`document:${docId}`).emit('document-collaborators', documentCollaborators[docId]);
      }
    }

    // Clean up workspace presence
    for (const wsId in workspaceCollaborators) {
      const originalLen = workspaceCollaborators[wsId].length;
      workspaceCollaborators[wsId] = workspaceCollaborators[wsId].filter(c => c.socketId !== socket.id);
      if (workspaceCollaborators[wsId].length !== originalLen) {
        io.to(`workspace:${wsId}`).emit('workspace-presence', workspaceCollaborators[wsId]);
      }
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Orbit Backend running on port ${PORT}`);
});
