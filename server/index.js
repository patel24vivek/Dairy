import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import animalsRouter from './routes/animals.js';
import milkLogsRouter from './routes/milkLogs.js';
import salesRouter from './routes/sales.js';
import expensesRouter from './routes/expenses.js';
import dashboardRouter from './routes/dashboard.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const hasFrontendDist = process.env.VERCEL !== '1' && fs.existsSync(path.join(distDir, 'index.html'));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Ensure MongoDB is connected before handling API requests
app.use('/api', async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: 'Database connection failed', details: err.message });
  }
});

if (!hasFrontendDist) {
  app.get('/', (_req, res) => {
    res.json({ name: 'KALP Buffalo OS Backend API', status: 'running' });
  });
}

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    dbState: states[mongoose.connection.readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
  });
});

app.use('/api/animals', animalsRouter);
app.use('/api/milk-logs', milkLogsRouter);
app.use('/api/sales', salesRouter);
app.use('/api/expenses', expensesRouter);
app.use('/api/dashboard', dashboardRouter);

// Serve built Vite frontend when deployed together (e.g. Render Web Service)
if (hasFrontendDist) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (process.env.VERCEL !== '1') {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('❌ MongoDB connection failed:', err.message);
      process.exit(1);
    });
}

export default app;
