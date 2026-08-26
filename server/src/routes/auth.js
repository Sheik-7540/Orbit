const express = require('express');
const { getCollection, createDocument, db } = require('../db');
const router = express.Router();

// Register
router.post('/register', (req, res) => {
  const { email, password, displayName } = req.body;
  if (!email || !password || !displayName) {
    return res.status(400).json({ error: 'Missing credentials.' });
  }

  const exists = getCollection('users').find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  const colors = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899"];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const user = createDocument('users', {
    email,
    password,
    displayName,
    photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${displayName}&backgroundColor=${randomColor.replace('#', '')}`,
    color: randomColor
  });

  // Make them member of General Workspace (ws-1) automatically so they see mock content
  createDocument('members', {
    workspaceId: 'ws-1',
    userId: user.id,
    role: 'member'
  });

  // Log activity
  createDocument('activityLogs', {
    workspaceId: 'ws-1',
    userId: user.id,
    userName: user.displayName,
    userPhoto: user.photoURL,
    type: 'member_joined',
    action: `joined General Workspace`,
    timestamp: new Date().toISOString()
  });

  const { password: _, ...safeUser } = user;
  res.status(201).json({ user: safeUser });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required.' });
  }

  const user = getCollection('users').find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const { password: _, ...safeUser } = user;
  res.status(200).json({ user: safeUser });
});

// Logout
router.post('/logout', (req, res) => {
  res.status(200).json({ message: 'Logged out successfully.' });
});

// Current User Details / Refresh Auth
router.get('/me/:id', (req, res) => {
  const user = getCollection('users').find(u => u.id === req.params.id);
  if (!user) {
    return res.status(444).json({ error: 'User not found.' });
  }
  const { password: _, ...safeUser } = user;
  res.status(200).json(safeUser);
});

module.exports = router;
