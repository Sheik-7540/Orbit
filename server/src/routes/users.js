const express = require('express');
const { getCollection, updateDocument, getDocumentById } = require('../db');
const router = express.Router();

// Get users list
router.get('/', (req, res) => {
  const users = getCollection('users').map(u => {
    const { password: _, ...safeUser } = u;
    return safeUser;
  });
  res.json(users);
});

// Update profile details
router.put('/profile', (req, res) => {
  const { userId, displayName, email } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const user = getDocumentById('users', userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const updated = updateDocument('users', userId, {
    displayName: displayName !== undefined ? displayName : user.displayName,
    email: email !== undefined ? email : user.email
  });

  const { password: _, ...safeUser } = updated;
  res.json(safeUser);
});

module.exports = router;
