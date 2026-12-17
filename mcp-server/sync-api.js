import express from 'express';
import cors from 'cors';
import { readHealthData, writeHealthData } from './store.js';
import { executeMcpTool, MCP_TOOLS } from './tools.js';

const app = express();
const PORT = process.env.PORT || 3333;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'health-status-sync-api', version: '1.1.0' });
});

app.get('/api/health-data', (_req, res) => {
  res.json(readHealthData());
});

app.post('/api/health-data', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || !body.profile || !Array.isArray(body.workouts)) {
    return res.status(400).json({ error: 'Payload inválido: profile e workouts são obrigatórios.' });
  }
  const updated = writeHealthData(body);
  return res.json(updated);
});

// JSON-RPC HTTP endpoint for Claude Duet mobile MCP
app.post('/mcp', (req, res) => {
  const { jsonrpc = '2.0', id = null, method, params = {} } = req.body || {};

  if (method === 'initialize') {
    return res.json({
      jsonrpc,
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'health-status-controller', version: '1.1.0' },
      },
    });
  }

  if (method === 'tools/list') {
    return res.json({ jsonrpc, id, result: { tools: MCP_TOOLS } });
  }

  if (method === 'tools/call') {
    const result = executeMcpTool(params.name, params.arguments || {});
    return res.json({ jsonrpc, id, result });
  }

  return res.status(400).json({
    jsonrpc,
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Health Status Sync + MCP API running on http://0.0.0.0:${PORT}`);
});
