import express from 'express';
import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Seed default recipes if none exist
function seedDefaultRecipes() {
  const count = db.prepare("SELECT COUNT(*) as c FROM recipes WHERE is_default = 1").get().c;
  if (count > 0) return;

  const defaults = [
    {
      title: 'Pâtes Carbonara',
      description: 'Le classique étudiant, rapide et délicieux.',
      prep_time: 15, servings: 2,
      ingredients: JSON.stringify([{ name: 'Pâtes', qty: '200g' }, { name: 'Lardons', qty: '100g' }, { name: 'Œufs', qty: '2' }, { name: 'Parmesan', qty: '50g' }]),
      steps: JSON.stringify(['Cuire les pâtes al dente', 'Faire revenir les lardons', 'Mélanger œufs et parmesan', 'Incorporer hors du feu']),
    },
    {
      title: 'Omelette Fromage',
      description: 'Prêt en 5 minutes, protéiné.',
      prep_time: 5, servings: 1,
      ingredients: JSON.stringify([{ name: 'Œufs', qty: '3' }, { name: 'Fromage', qty: '30g' }, { name: 'Beurre', qty: '1 noix' }]),
      steps: JSON.stringify(['Battre les œufs', 'Faire fondre le beurre en poêle', 'Cuire et ajouter le fromage', 'Replier et servir']),
    },
    {
      title: 'Riz Sauté aux Légumes',
      description: 'Idéal pour vider le frigo.',
      prep_time: 20, servings: 2,
      ingredients: JSON.stringify([{ name: 'Riz', qty: '200g' }, { name: 'Carottes', qty: '2' }, { name: 'Petits pois', qty: '100g' }, { name: 'Sauce soja', qty: '2 cs' }]),
      steps: JSON.stringify(['Cuire le riz', 'Faire sauter les légumes', 'Ajouter le riz et la sauce soja', 'Mélanger 2 min']),
    },
    {
      title: 'Croque-Monsieur',
      description: 'Le sandwich chaud indétrônable.',
      prep_time: 10, servings: 2,
      ingredients: JSON.stringify([{ name: 'Pain de mie', qty: '4 tranches' }, { name: 'Jambon', qty: '2 tranches' }, { name: 'Fromage', qty: '60g' }, { name: 'Beurre', qty: '1 noix' }]),
      steps: JSON.stringify(['Beurrer le pain', 'Mettre jambon et fromage', 'Cuire à la poêle 3 min par côté']),
    },
    {
      title: 'Soupe de Tomates',
      description: 'Économique et réconfortante.',
      prep_time: 25, servings: 3,
      ingredients: JSON.stringify([{ name: 'Tomates', qty: '500g' }, { name: 'Oignon', qty: '1' }, { name: 'Bouillon', qty: '500ml' }, { name: 'Huile d\'olive', qty: '2 cs' }]),
      steps: JSON.stringify(['Faire revenir l\'oignon', 'Ajouter les tomates coupées', 'Verser le bouillon', 'Mixer et assaisonner']),
    },
    {
      title: 'Crêpes',
      description: 'Pour le goûter ou le dîner.',
      prep_time: 20, servings: 4,
      ingredients: JSON.stringify([{ name: 'Farine', qty: '250g' }, { name: 'Lait', qty: '500ml' }, { name: 'Œufs', qty: '3' }, { name: 'Beurre', qty: '30g' }]),
      steps: JSON.stringify(['Mélanger farine et œufs', 'Ajouter le lait progressivement', 'Incorporer le beurre fondu', 'Cuire à la poêle']),
    },
  ];

  const insert = db.prepare(
    'INSERT INTO recipes (id, title, description, prep_time, servings, ingredients, steps, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, 1)'
  );
  for (const r of defaults) {
    insert.run(randomUUID(), r.title, r.description, r.prep_time, r.servings, r.ingredients, r.steps);
  }
}
seedDefaultRecipes();

// GET /recipes — list all (default + group)
router.get('/', authenticate, (req, res) => {
  try {
    const user = db.prepare('SELECT group_id FROM users WHERE id = ?').get(req.userId);
    const recipes = db.prepare(`
      SELECT r.*, u.name as author_name, u.color as author_color
      FROM recipes r
      LEFT JOIN users u ON r.author_id = u.id
      WHERE r.is_default = 1 OR r.group_id = ?
      ORDER BY r.is_default DESC, r.created_at DESC
    `).all(user?.group_id || '');
    res.json({ recipes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /recipes — create custom recipe
router.post('/', authenticate, (req, res) => {
  try {
    const user = db.prepare('SELECT group_id FROM users WHERE id = ?').get(req.userId);
    const { title, description, prep_time, servings, ingredients, steps } = req.body;
    if (!title) return res.status(400).json({ error: 'Titre manquant' });

    const id = randomUUID();
    db.prepare(
      'INSERT INTO recipes (id, title, description, prep_time, servings, ingredients, steps, author_id, group_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, title, description || '', prep_time || 15, servings || 2,
      JSON.stringify(ingredients || []), JSON.stringify(steps || []),
      req.userId, user?.group_id || null
    );

    const recipe = db.prepare('SELECT r.*, u.name as author_name, u.color as author_color FROM recipes r LEFT JOIN users u ON r.author_id = u.id WHERE r.id = ?').get(id);
    res.status(201).json({ recipe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
