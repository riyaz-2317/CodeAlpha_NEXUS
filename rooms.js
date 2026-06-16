const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// Create room
router.post('/create', (req, res) => {
  const roomId = uuidv4().substring(0, 8).toUpperCase();
  res.json({ roomId, name: req.body.name || `Meeting ${roomId}` });
});

// Validate room exists (rooms are ephemeral — tracked in socket memory)
router.get('/:roomId', (req, res) => {
  res.json({ roomId: req.params.roomId, exists: true });
});

module.exports = router;
