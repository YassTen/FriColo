import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🍕 FriColo API running on http://0.0.0.0:${PORT}`);
});
