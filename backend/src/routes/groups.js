import express from 'express';
import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /groups — create group
router.post('/', authenticate, (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Nom du groupe manquant' });

    const id = randomUUID();
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    db.prepare('INSERT INTO groups (id, name, invite_code) VALUES (?, ?, ?)').run(id, name, inviteCode);
    db.prepare('UPDATE users SET group_id = ? WHERE id = ?').run(id, req.userId);

    const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(id);
    res.status(201).json({ group });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /groups/join — join by invite code
router.post('/join', authenticate, (req, res) => {
  try {
    const { inviteCode } = req.body;
    const group = db.prepare('SELECT * FROM groups WHERE invite_code = ?').get(inviteCode);
    if (!group) return res.status(404).json({ error: 'Code invalide' });

    db.prepare('UPDATE users SET group_id = ? WHERE id = ?').run(group.id, req.userId);
    res.json({ group });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /groups/my — get current user's group info + members
router.get('/my', authenticate, (req, res) => {
  try {
    const user = db.prepare('SELECT group_id FROM users WHERE id = ?').get(req.userId);
    if (!user?.group_id) return res.status(404).json({ error: 'Pas dans un groupe' });

    const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(user.group_id);
    const members = db.prepare('SELECT id, name, email, color FROM users WHERE group_id = ?').all(user.group_id);
    res.json({ group, members });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
