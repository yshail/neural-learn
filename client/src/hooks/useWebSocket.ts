import { useState, useEffect, useRef, useCallback } from 'react';

interface WSMessage {
  type: string;
  content?: string;
  message?: string;
}

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Map<string, (msg: WSMessage) => void>>(new Map());

  const connect = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws?token=${token}`);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      // Reconnect after 3s
      setTimeout(connect, 3000);
    };

    ws.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data);
        const handler = handlersRef.current.get(msg.type);
        if (handler) handler(msg);
      } catch {
        // ignore parse errors
      }
    };

    wsRef.current = ws;
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  const send = useCallback((data: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  const on = useCallback((type: string, handler: (msg: WSMessage) => void) => {
    handlersRef.current.set(type, handler);
  }, []);

  const off = useCallback((type: string) => {
    handlersRef.current.delete(type);
  }, []);

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return { connected, connect, disconnect, send, on, off };
}
