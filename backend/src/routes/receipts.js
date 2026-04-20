import express from 'express';
import multer from 'multer';
import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Mock setup for file upload directly in memory
const upload = multer({ storage: multer.memoryStorage() });

// Helper: get user's group_id
function getUserGroupId(userId) {
  const u = db.prepare('SELECT group_id FROM users WHERE id = ?').get(userId);
  return u?.group_id;
}

import Tesseract from 'tesseract.js';

// Real OCR function
const analyzeRealReceipt = async (imageBuffer) => {
  let text = "";
  try {
    // Run OCR safely
    const result = await Tesseract.recognize(imageBuffer, 'fra');
    text = result.data.text;
  } catch (err) {
    console.error("Tesseract processing error:", err);
    // Continue with empty text to return zero elements without crashing
    text = "";
  }
  
  const textUpper = text.toUpperCase();
  
  // Find store by basic keyword search in text
  let store = 'Inconnu';
  if (textUpper.includes('CARREFOUR')) store = 'Carrefour';
  else if (textUpper.includes('LIDL')) store = 'Lidl';
  else if (textUpper.includes('ACTION')) store = 'Action';
  else if (textUpper.includes('MONOPRIX')) store = 'Monoprix';
  else if (textUpper.includes('ALDI')) store = 'Aldi';
  
  // Basic line parser looking for a price "X.XX" or "X,XX"
  const lines = text.split('\n').filter(l => l.trim().length > 3);
  let total = 0;
  const products = [];
  
  const priceRegex = /([\d]+[.,][\d]{2})(?!.*[\d][.,][\d]{2})/; // Last price-like element
  
  for (const line of lines) {
    if (line.toUpperCase().includes('TOTAL')) {
      const m = line.match(priceRegex);
      if (m) total = parseFloat(m[1].replace(',', '.'));
      continue;
    }
    
    // Check if line looks like a product (has textual characters and a price)
    if (/[a-zA-Z]{3,}/.test(line) && priceRegex.test(line)) {
      const match = line.match(priceRegex);
      const rawPrice = match[1];
      const nameRaw = line.substring(0, match.index).replace(/[^a-zA-Z\sÀ-ÿ]/g, '').trim();
      
      if (nameRaw.length < 3) continue;
      
      const price = parseFloat(rawPrice.replace(',', '.'));
      if (price <= 0) continue;
      
      // Determine category roughly
      const nameUpper = nameRaw.toUpperCase();
      let category = 'cupboard'; // default
      if (store === 'Action' || /EPONGE|LESSIVE|PAPIER|GEL|DOUCHE|SAVON|NETTOYANT|MOUCHOIR|BROSSE/i.test(nameUpper)) {
        category = 'household';
      } else if (/LAIT|OEUF|BEURRE|POULET|JAMBON|FROMAGE|FRAIS|VIANDE|YAOURT|SALADE|FRUIT|LEGUME|TOMATE|CREME/i.test(nameUpper)) {
        category = 'fridge';
      }
      
      products.push({
        name: nameRaw.substring(0, 25), // clean length
        category,
        quantity: 1,
        price
      });
    }
  }
  
  return { store, products, total };
};

// POST /receipts/scan — Analyze receipt
router.post('/scan', authenticate, upload.single('receipt'), async (req, res) => {
  try {
    const groupId = getUserGroupId(req.userId);
    if (!groupId) return res.status(400).json({ error: 'Pas dans un groupe' });

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Aucune image envoyée' });
    }

    // Use Tesseract analysis
    const analysis = await analyzeRealReceipt(req.file.buffer);

    // Directly insert into products
    const inserted = [];
    const insert = db.prepare(
      'INSERT INTO products (id, name, category, quantity, price, added_by_id, group_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    for (const item of analysis.products) {
      const id = randomUUID();
      insert.run(id, item.name, item.category, item.quantity, item.price, req.userId, groupId);
      inserted.push(db.prepare('SELECT p.*, u.name as added_by_name, u.color as added_by_color FROM products p JOIN users u ON p.added_by_id = u.id WHERE p.id = ?').get(id));
    }

    res.status(201).json({
      store: analysis.store,
      total: analysis.total,
      products: inserted
    });
  } catch (err) {
    console.error('Scan Error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
