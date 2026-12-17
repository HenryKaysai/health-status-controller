import express from 'express';
import cors from 'cors';
import { readHealthData, writeHealthData } from './store.js';
import { executeMcpTool, MCP_TOOLS } from './tools.js';

const app = express();
const PORT = process.env.PORT || 3333;
const API_KEY = process.env.MCP_API_KEY || '';

app.use(
  cors({
    origin: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Mcp-Session-Id', 'MCP-Protocol-Version'],
    exposedHeaders: ['Mcp-Session-Id'],
  })
);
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

const SUPPORTED_PROTOCOL_VERSIONS = new Set(['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25']);

function handleMcpMessage(msg) {
  const { jsonrpc = '2.0', id, method, params = {} } = msg || {};
  const isNotification = id === undefined || (typeof method === 'string' && method.startsWith('notifications/'));

  console.log(`[MCP] method=${method} id=${id ?? 'notification'}`);

  if (isNotification) {
    return null;
  }

  if (method === 'initialize') {
    const requestedVersion = params?.protocolVersion;
    const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.has(requestedVersion)
      ? requestedVersion
      : '2025-03-26';
    return {
      jsonrpc,
      id,
      result: {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'health-status-controller', version: '1.2.0' },
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc, id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc, id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const result = executeMcpTool(params?.name, params?.arguments || {});
    return { jsonrpc, id, result };
  }

  if (method === 'resources/list') {
    return { jsonrpc, id, result: { resources: [] } };
  }

  if (method === 'resources/templates/list') {
    return { jsonrpc, id, result: { resourceTemplates: [] } };
  }

  if (method === 'prompts/list') {
    return { jsonrpc, id, result: { prompts: [] } };
  }

  return {
    jsonrpc,
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

// Streamable HTTP MCP endpoint for Claude Duet / remote MCP clients
app.post('/mcp', requireAuth, (req, res) => {
  const payload = req.body;

  if (!payload || (typeof payload !== 'object' && !Array.isArray(payload))) {
    return res.status(400).json({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid Request' },
    });
  }

  if (Array.isArray(payload)) {
    const responses = payload.map(handleMcpMessage).filter((item) => item !== null);
    if (responses.length === 0) {
      return res.status(202).end();
    }
    return res.status(200).json(responses);
  }

  const response = handleMcpMessage(payload);
  if (response === null) {
    return res.status(202).end();
  }
  return res.status(200).json(response);
});

app.get('/mcp', requireAuth, (_req, res) => {
  res.setHeader('Allow', 'POST, DELETE, OPTIONS');
  return res.status(405).json({ error: 'Method Not Allowed: use POST for Streamable HTTP JSON-RPC.' });
});

app.delete('/mcp', requireAuth, (_req, res) => {
  return res.status(204).end();
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Health Status Sync + MCP API running on http://0.0.0.0:${PORT}`);
});
