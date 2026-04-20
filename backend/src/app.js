import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import groupsRouter from './routes/groups.js';
import productsRouter from './routes/products.js';
import recipesRouter from './routes/recipes.js';
import receiptsRouter from './routes/receipts.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok', app: 'FriColo API' }));

app.use('/auth', authRouter);
app.use('/groups', groupsRouter);
app.use('/products', productsRouter);
app.use('/recipes', recipesRouter);
app.use('/receipts', receiptsRouter);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
});

export default app;
