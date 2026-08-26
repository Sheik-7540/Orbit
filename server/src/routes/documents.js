const express = require('express');
const { getCollection, createDocument, updateDocument, deleteDocument, getDocumentById } = require('../db');
const router = express.Router();

// Get documents for a workspace
router.get('/', (req, res) => {
  const { workspaceId, search } = req.query;
  if (!workspaceId) {
    return res.status(400).json({ error: 'workspaceId query parameter is required' });
  }

  let list = getCollection('documents').filter(doc => doc.workspaceId === workspaceId);

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(doc =>
      doc.title.toLowerCase().includes(q) ||
      (doc.content && doc.content.toLowerCase().includes(q))
    );
  }

  res.json(list);
});

// Create document
router.post('/', (req, res) => {
  const { title, content, workspaceId, createdBy } = req.body;
  if (!title || !workspaceId || !createdBy) {
    return res.status(400).json({ error: 'title, workspaceId, and createdBy are required' });
  }

  const doc = createDocument('documents', {
    workspaceId,
    title,
    content: content || '<h1>' + title + '</h1><p>Start collaborating here!</p>',
    createdBy,
    favorite: false,
    lastEditedBy: createdBy
  });

  // Log activity
  const user = getDocumentById('users', createdBy);
  createDocument('activityLogs', {
    workspaceId,
    userId: createdBy,
    userName: user ? user.displayName : 'A user',
    userPhoto: user ? user.photoURL : '',
    type: 'document_created',
    action: `created document '${title}'`,
    timestamp: new Date().toISOString()
  });

  res.status(201).json(doc);
});

// Retrieve single document
router.get('/:id', (req, res) => {
  const doc = getDocumentById('documents', req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }
  res.json(doc);
});

// Edit / Update document content
router.put('/:id', (req, res) => {
  const { title, content, lastEditedBy } = req.body;
  const doc = getDocumentById('documents', req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }

  const updated = updateDocument('documents', req.params.id, {
    title: title !== undefined ? title : doc.title,
    content: content !== undefined ? content : doc.content,
    lastEditedBy: lastEditedBy || doc.lastEditedBy
  });

  // Add a history item
  if (lastEditedBy) {
    createDocument('documentEdits', {
      documentId: req.params.id,
      userId: lastEditedBy,
      editedAt: new Date().toISOString(),
      summary: title !== undefined ? "Renamed document" : "Updated content details"
    });

    // Add general activity log occasionally
    const user = getDocumentById('users', lastEditedBy);
    createDocument('activityLogs', {
      workspaceId: doc.workspaceId,
      userId: lastEditedBy,
      userName: user ? user.displayName : 'A user',
      userPhoto: user ? user.photoURL : '',
      type: 'document_edited',
      action: `edited document '${updated.title}'`,
      timestamp: new Date().toISOString()
    });
  }

  res.json(updated);
});

// Delete document
router.delete('/:id', (req, res) => {
  const doc = getDocumentById('documents', req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }

  deleteDocument('documents', req.params.id);
  res.json({ message: 'Document deleted successfully', deletedId: req.params.id });
});

// Toggle document favorite status
router.post('/:id/favorite', (req, res) => {
  const doc = getDocumentById('documents', req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }

  const updated = updateDocument('documents', req.params.id, {
    favorite: !doc.favorite
  });

  res.json(updated);
});

// Get document editing history / versions
router.get('/:id/history', (req, res) => {
  const edits = getCollection('documentEdits')
    .filter(e => e.documentId === req.params.id)
    .sort((a, b) => new Date(b.editedAt) - new Date(a.editedAt));

  const detailedEdits = edits.map(e => {
    const uObj = getDocumentById('users', e.userId) || {};
    return {
      ...e,
      userName: uObj.displayName || 'Unknown Editor',
      userPhoto: uObj.photoURL || '',
      userColor: uObj.color || '#94A3B8'
    };
  });

  res.json(detailedEdits);
});

module.exports = router;
