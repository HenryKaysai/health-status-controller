import express from 'express';
import cors from 'cors';
import { readHealthData, writeHealthData } from './store.js';
import { executeMcpTool, MCP_TOOLS } from './tools.js';

const app = express();
const PORT = process.env.PORT || 3333;
const API_KEY = process.env.MCP_API_KEY || '';

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function requireAuth(req, res, next) {
  if (!API_KEY) return next();
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token : '';
  if (bearer === API_KEY || queryToken === API_KEY) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized: token inválido ou ausente.' });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'health-status-sync-api', version: '1.1.0', authEnabled: Boolean(API_KEY) });
});

app.get('/api/health-data', requireAuth, (_req, res) => {
  res.json(readHealthData());
});

app.post('/api/health-data', requireAuth, (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || !body.profile || !Array.isArray(body.workouts)) {
    return res.status(400).json({ error: 'Payload inválido: profile e workouts são obrigatórios.' });
  }
  const updated = writeHealthData(body);
  return res.json(updated);
});

// JSON-RPC HTTP endpoint for Claude Duet mobile MCP
app.post('/mcp', requireAuth, (req, res) => {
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
