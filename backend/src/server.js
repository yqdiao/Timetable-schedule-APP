import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { ensureDataDir } from './config/fileDb.js';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import calendarRoutes from './routes/calendar.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret === 'secret') {
  console.warn('Warning: JWT_SECRET is not set or is default. Set JWT_SECRET in .env for production.');
}

await ensureDataDir();

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/calendar', calendarRoutes);

// Serve frontend build so the app is accessible as a single web app
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
const fs = await import('fs/promises');
let hasFrontend = false;
try {
  await fs.access(path.join(frontendDist, 'index.html'));
  hasFrontend = true;
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} catch {
  // No frontend build yet (dev mode); API-only
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Using file-based database (no MongoDB required)`);
  if (hasFrontend) {
    console.log(`Web app (this machine): http://localhost:${PORT}`);
    console.log(`Web app (same network):  http://<your-IP>:${PORT}`);
  } else {
    console.log('Run "npm run build" then restart to serve the web app.');
  }
});
