import express from 'express';
import cors from 'cors';
import { readHealthData, writeHealthData } from './store.js';

const app = express();
const PORT = process.env.PORT || 3333;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'health-status-sync-api' });
});

app.get('/api/health-data', (_req, res) => {
  res.json(readHealthData());
});

app.post('/api/health-data', (req, res) => {
  const updated = writeHealthData(req.body);
  res.json(updated);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Health Status Sync API running on http://0.0.0.0:${PORT}`);
});
