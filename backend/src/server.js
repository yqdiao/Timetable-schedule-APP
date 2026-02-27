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
const PORT = process.env.PORT || 3100;

// CORS – allow any origin so ngrok / LAN / public URLs all work
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── ngrok free-tier compatibility ──
// ngrok shows an interstitial page for browser requests unless the correct
// cookie is present. ngrok's JS sets "abuse_interstitial=<hostname>" on
// click-through. We also set it from our server so it persists even if the
// browser clears the original cookie (e.g. after restart).
app.use((req, res, next) => {
  // Use the Host header from the request to build the correct cookie value
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  if (host.includes('ngrok')) {
    // Set the exact cookie ngrok expects — name: abuse_interstitial, value: hostname
    res.setHeader('Set-Cookie', [
      `abuse_interstitial=${host}; Path=/; SameSite=Lax; Max-Age=604800`,
    ]);
  }
  next();
});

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

  // Serve static assets with proper cache headers
  app.use(express.static(frontendDist, {
    maxAge: '1d',
    etag: true,
    index: false, // We handle index.html manually for SPA fallback
  }));

  // SPA fallback — all non-API GET requests serve index.html
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.setHeader('Content-Type', 'text/html');
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} catch {
  // No frontend build yet (dev mode); API-only
  console.log('⚠  frontend/dist not found — run "npm run build" first.');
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
