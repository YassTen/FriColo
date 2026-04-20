import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import db from '../config/database.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fricolo_secret_dev_2024';

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, name, password, color } = req.body;
    if (!email || !name || !password) return res.status(400).json({ error: 'Champs manquants' });

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(409).json({ error: 'Email déjà utilisé' });

    const hashed = await bcrypt.hash(password, 10);
    const id = randomUUID();
    db.prepare('INSERT INTO users (id, email, name, password, color) VALUES (?, ?, ?, ?, ?)')
      .run(id, email, name, hashed, color || '#6C5CE7');

    const user = db.prepare('SELECT id, email, name, color, group_id FROM users WHERE id = ?').get(id);
    const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Champs manquants' });

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return res.status(401).json({ error: 'Identifiants incorrects' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Identifiants incorrects' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Non authentifié' });
  try {
    const token = authHeader.split(' ')[1];
    const { userId } = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, email, name, color, group_id FROM users WHERE id = ?').get(userId);
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json({ user });
  } catch {
    res.status(401).json({ error: 'Token invalide' });
  }
});

export default router;
