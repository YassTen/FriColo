import express from 'express';
import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Helper: get user's group_id
function getUserGroupId(userId) {
  const u = db.prepare('SELECT group_id FROM users WHERE id = ?').get(userId);
  return u?.group_id;
}

// GET /products — list all products for group (not consumed)
router.get('/', authenticate, (req, res) => {
  try {
    const groupId = getUserGroupId(req.userId);
    if (!groupId) return res.status(400).json({ error: 'Pas dans un groupe' });

    const products = db.prepare(`
      SELECT p.*, u.name as added_by_name, u.color as added_by_color
      FROM products p
      JOIN users u ON p.added_by_id = u.id
      WHERE p.group_id = ? AND p.consumed = 0
      ORDER BY p.created_at DESC
    `).all(groupId);

    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /products — add product(s)
router.post('/', authenticate, (req, res) => {
  try {
    const groupId = getUserGroupId(req.userId);
    if (!groupId) return res.status(400).json({ error: 'Pas dans un groupe' });

    const items = Array.isArray(req.body) ? req.body : [req.body];
    const inserted = [];

    const insert = db.prepare(
      'INSERT INTO products (id, name, category, quantity, price, added_by_id, group_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    for (const item of items) {
      const { name, category, quantity = 1, price = 0 } = item;
      if (!name || !category) continue;
      const id = randomUUID();
      insert.run(id, name, category, quantity, price, req.userId, groupId);
      inserted.push(db.prepare('SELECT p.*, u.name as added_by_name, u.color as added_by_color FROM products p JOIN users u ON p.added_by_id = u.id WHERE p.id = ?').get(id));
    }

    res.status(201).json({ products: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /products/:id — consume (mark as consumed)
router.delete('/:id', authenticate, (req, res) => {
  try {
    db.prepare('UPDATE products SET consumed = 1 WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /products/stats — fill levels for fridge & cupboard
router.get('/stats', authenticate, (req, res) => {
  try {
    const groupId = getUserGroupId(req.userId);
    if (!groupId) return res.status(400).json({ error: 'Pas dans un groupe' });

    const fridgeCount = db.prepare("SELECT COUNT(*) as c FROM products WHERE group_id = ? AND category = 'fridge' AND consumed = 0").get(groupId).c;
    const cupboardCount = db.prepare("SELECT COUNT(*) as c FROM products WHERE group_id = ? AND category IN ('cupboard', 'household') AND consumed = 0").get(groupId).c;

    // Fill level: 0 = empty, 1 = medium (5-14), 2 = full (15+)
    const getLevel = (count) => count === 0 ? 0 : count < 10 ? 1 : 2;

    // Budget stats per user this month
    const budgetStats = db.prepare(`
      SELECT u.id, u.name, u.color, COALESCE(SUM(p.price), 0) as total
      FROM users u
      LEFT JOIN products p ON p.added_by_id = u.id AND p.group_id = ? AND p.created_at >= date('now', 'start of month')
      WHERE u.group_id = ?
      GROUP BY u.id
    `).all(groupId, groupId);

    res.json({
      fridge: { count: fridgeCount, level: getLevel(fridgeCount) },
      cupboard: { count: cupboardCount, level: getLevel(cupboardCount) },
      budgetStats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
