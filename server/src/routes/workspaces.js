const express = require('express');
const { getCollection, createDocument, getDocumentById, deleteDocument, db } = require('../db');
const router = express.Router();

// Get workspaces for a user (either owned or is member)
router.get('/', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Find workspaces where user is member or owner
  const memberWorkspaceIds = getCollection('members')
    .filter(m => m.userId === userId)
    .map(m => m.workspaceId);

  const list = getCollection('workspaces').filter(ws => memberWorkspaceIds.includes(ws.id));
  res.json(list);
});

// Create workspace
router.post('/', (req, res) => {
  const { name, description, ownerId } = req.body;
  if (!name || !ownerId) {
    return res.status(400).json({ error: 'name and ownerId are required' });
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const workspace = createDocument('workspaces', {
    name,
    slug,
    ownerId,
    description: description || `Collaborative workspace for ${name}.`
  });

  // Create member mapping
  createDocument('members', {
    workspaceId: workspace.id,
    userId: ownerId,
    role: 'owner'
  });

  // Log activity
  const user = getDocumentById('users', ownerId);
  createDocument('activityLogs', {
    workspaceId: workspace.id,
    userId: ownerId,
    userName: user ? user.displayName : 'Owner',
    userPhoto: user ? user.photoURL : '',
    type: 'member_joined',
    action: `created workspace ${name}`,
    timestamp: new Date().toISOString()
  });

  res.status(201).json(workspace);
});

// View members of a workspace
router.get('/:id/members', (req, res) => {
  const { id } = req.params;
  const workspaceMembers = getCollection('members').filter(m => m.workspaceId === id);
  const userList = getCollection('users');

  const detailedMembers = workspaceMembers.map(m => {
    const uObj = userList.find(u => u.id === m.userId) || {};
    return {
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      displayName: uObj.displayName || 'Unknown Member',
      email: uObj.email || '',
      photoURL: uObj.photoURL || '',
      color: uObj.color || '#94A3B8'
    };
  });

  res.json(detailedMembers);
});

// Invite / Add a member to a workspace
router.post('/:id/invite', (req, res) => {
  const { id } = req.params;
  const { email, role } = req.body; // invite by email

  if (!email) {
    return res.status(400).json({ error: 'Email is required to invite member.' });
  }

  const user = getCollection('users').find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'User with this email not found in Orbit database.' });
  }

  // Check if already a member
  const isMember = getCollection('members').some(m => m.workspaceId === id && m.userId === user.id);
  if (isMember) {
    return res.status(400).json({ error: 'User is already a member of this workspace.' });
  }

  // Add member
  const member = createDocument('members', {
    workspaceId: id,
    userId: user.id,
    role: role || 'member'
  });

  // Add activity log
  createDocument('activityLogs', {
    workspaceId: id,
    userId: user.id,
    userName: user.displayName,
    userPhoto: user.photoURL,
    type: 'member_joined',
    action: `joined the workspace via invitation`,
    timestamp: new Date().toISOString()
  });

  // Add Notification
  createDocument('notifications', {
    userId: user.id,
    workspaceId: id,
    title: 'Workspace Invite',
    message: `You have been added to ${getDocumentById('workspaces', id)?.name || 'a workspace'}.`,
    read: false
  });

  res.status(200).json({ message: 'Member invited successfully!', user });
});

// Delete Workspace ( cascaded cleanup )
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const requesterId = req.query.userId || req.body.userId;

  const workspace = getDocumentById('workspaces', id);
  if (!workspace) {
    return res.status(404).json({ error: 'Workspace not found' });
  }

  if (!requesterId) {
    return res.status(400).json({ error: 'userId of the requester is required to delete a workspace.' });
  }

  // Enforce ownership: only the workspace owner is allowed to delete it.
  if (workspace.ownerId !== requesterId) {
    return res.status(403).json({ error: 'Only the workspace owner is allowed to delete this workspace.' });
  }

  // Delete from workspaces collection
  deleteDocument('workspaces', id);

  // Cascading cleanup
  db.members = db.members.filter(m => m.workspaceId !== id);
  db.documents = db.documents.filter(d => d.workspaceId !== id);
  db.messages = db.messages.filter(m => m.workspaceId !== id);
  db.activityLogs = db.activityLogs.filter(a => a.workspaceId !== id);
  db.notifications = db.notifications.filter(n => n.workspaceId !== id);

  res.status(200).json({ message: 'Workspace and all its assets deleted successfully', deletedId: id });
});

module.exports = router;
