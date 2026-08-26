const express = require('express');
const { getCollection, updateDocument } = require('../db');
const router = express.Router();

// Get active user notifications
router.get('/', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const notifications = getCollection('notifications')
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(notifications);
});

// Mark all notifications as read
router.post('/read-all', (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const userNotifs = getCollection('notifications').filter(n => n.userId === userId);
  userNotifs.forEach(n => {
    updateDocument('notifications', n.id, { read: true });
  });

  res.json({ message: 'All notifications marked as read' });
});

// Get user activity feed across workspaces they belong to
router.get('/activity', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Get user's workspaces
  const workspaces = getCollection('members')
    .filter(m => m.userId === userId)
    .map(m => m.workspaceId);

  // Return logs for these workspaces
  const logs = getCollection('activityLogs')
    .filter(log => workspaces.includes(log.workspaceId))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 15); // Return top 15

  res.json(logs);
});

module.exports = router;
