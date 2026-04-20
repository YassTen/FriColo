import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'fricolo_secret_dev_2024';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Non authentifié' });
  try {
    const token = authHeader.split(' ')[1];
    const { userId } = jwt.verify(token, JWT_SECRET);
    req.userId = userId;
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide' });
  }
}
