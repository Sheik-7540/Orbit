const express = require('express');
const { getCollection, createDocument, getDocumentById } = require('../db');
const router = express.Router();

// Get messages for a workspace
router.get('/', (req, res) => {
  const { workspaceId } = req.query;
  if (!workspaceId) {
    return res.status(400).json({ error: 'workspaceId is required' });
  }

  const messages = getCollection('messages')
    .filter(m => m.workspaceId === workspaceId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  res.json(messages);
});

// Post a workspace message
router.post('/', (req, res) => {
  const { workspaceId, senderId, text } = req.body;
  if (!workspaceId || !senderId || !text) {
    return res.status(400).json({ error: 'workspaceId, senderId, and text are required' });
  }

  const user = getDocumentById('users', senderId);
  if (!user) {
    return res.status(444).json({ error: 'Sender user not found' });
  }

  const msg = createDocument('messages', {
    workspaceId,
    senderId,
    senderName: user.displayName,
    senderPhoto: user.photoURL,
    senderColor: user.color,
    text,
    timestamp: new Date().toISOString()
  });

  // Log activity
  createDocument('activityLogs', {
    workspaceId,
    userId: senderId,
    userName: user.displayName,
    userPhoto: user.photoURL,
    type: 'message_sent',
    action: `posted in team chat`,
    timestamp: new Date().toISOString()
  });

  res.status(201).json(msg);
});

module.exports = router;
