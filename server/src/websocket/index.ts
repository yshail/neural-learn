import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { handleAsk } from './handlers';

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const token = url.searchParams.get('token');

    if (!token) {
      ws.close(4001, 'Authentication required');
      return;
    }

    let userId: string;
    try {
      const decoded = jwt.verify(token, env.jwtSecret) as { id: string };
      userId = decoded.id;
    } catch {
      ws.close(4001, 'Invalid token');
      return;
    }

    ws.on('message', async (data) => {
      try {
        const payload = JSON.parse(data.toString());

        switch (payload.type) {
          case 'ask':
            await handleAsk(ws, userId, payload);
            break;
          default:
            ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
        }
      } catch {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.send(JSON.stringify({ type: 'connected' }));
  });

  return wss;
}
