import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { getDb } from './db.js';
import { newId } from './helpers.js';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import functionsRoutes from './routes/functions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// CORS: reflect the request origin (works for both the Vite dev proxy on
// :5173 and any direct/production origin) and allow credentials so Bearer
// tokens in the Authorization header always pass preflight.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20mb' }));

// Attach the Mongo db handle to every request (cached connection).
app.use(async (req, res, next) => {
  try {
    req.db = await getDb();
    next();
  } catch (e) {
    res.status(500).json({ error: 'DB connection error: ' + e.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/functions', functionsRoutes);

// Serve the built frontend in production and fall back to index.html for SPA routes.
const distDir = path.resolve(__dirname, '..', 'dist');
app.use(express.static(distDir));
app.get('*splat', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => { if (err) next(err); });
});

const PORT = process.env.PORT || 4000;

async function ensureAdmin() {
  const db = await getDb();
  const col = db.collection('User');
  const email = String(process.env.ADMIN_EMAIL ).toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const existing = await col.findOne({ email });
  if (existing) {
    // Always sync the admin credentials to the .env values so login works even
    // if the User collection was pre-seeded with a different password/casing.
    await col.updateOne({ id: existing.id }, { $set: {
      password_hash: await bcrypt.hash(password, 10),
      is_verified: true,
      role: 'admin',
    }});
    console.log(`\n[setup] Admin account synced — email: ${email}\n`);
    return;
  }
  // Fix an admin record stored with a different email casing (login lowercases).
  const caseFix = await col.findOne({ email: { $regex: new RegExp('^' + email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') } });
  if (caseFix) {
    await col.updateOne({ id: caseFix.id }, { $set: { email, password_hash: caseFix.password_hash || await bcrypt.hash(password, 10), is_verified: true, role: 'admin' }});
    console.log(`\n[setup] Normalized admin email -> ${email}\n`);
    return;
  }
  const now = new Date().toISOString();
  await col.insertOne({
    id: newId(), email, full_name: 'Admin', role: 'admin', warehouse: '',
    password_hash: await bcrypt.hash(password, 10), is_verified: true, created_date: now,
  });
  console.log(`\n[setup] Created admin user — email: ${email}  password: ${password}\n`);
}

app.listen(PORT, async () => {
  try {
    await ensureAdmin();
  } catch (e) {
    console.error('ensureAdmin failed:', e.message);
  }
  console.log(`\nInventory API server running on http://localhost:${PORT}`);
  console.log(`Frontend (dev): http://localhost:5173  |  API proxy target: http://localhost:${PORT}\n`);
});