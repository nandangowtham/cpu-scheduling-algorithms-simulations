
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import processRoutes from './routes/processRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import { CRunnerError } from './services/cRunner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'cpu-scheduler-api', port: PORT });
});

app.use('/api/processes', processRoutes);
app.use('/api', scheduleRoutes);
app.use('/api/resources', resourceRoutes);

// Serve frontend
const frontendPath = path.resolve(__dirname, '../../frontend/dist');

app.use(express.static(frontendPath));

// Handle frontend routes
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Error handling
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid JSON request body.'
    });
  }

  if (err instanceof CRunnerError) {
    return res.status(err.statusCode).json({
      ok: false,
      error: err.message
    });
  }

  console.error('[API Error]', err);

  res.status(500).json({
    ok: false,
    error: err.message || 'Internal server error.'
  });
});

app.listen(PORT, () => {
  console.log(`CPU Scheduler running on port ${PORT}`);
});
