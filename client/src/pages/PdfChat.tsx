import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { useWebSocket } from '../hooks/useWebSocket';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function PdfChat() {
  const { id } = useParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [pdfTitle, setPdfTitle] = useState('');
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const streamingContentRef = useRef('');
  const ws = useWebSocket();

  useEffect(() => {
    if (!id) return;

    // Fetch PDF info and chat history
    api.get(`/pdfs/${id}`).then((res) => setPdfTitle(res.data.pdf.title)).catch(() => {});
    api.get(`/chats/${id}`).then((res) => {
      if (res.data.messages) setMessages(res.data.messages);
    }).catch(() => {});

    // Connect WebSocket
    ws.connect();

    return () => ws.disconnect();
  }, [id]);

  useEffect(() => {
    ws.on('stream_start', () => {
      setStreaming(true);
      streamingContentRef.current = '';
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
    });

    ws.on('stream_chunk', (msg) => {
      streamingContentRef.current += msg.content || '';
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: streamingContentRef.current,
        };
        return updated;
      });
    });

    ws.on('stream_end', () => {
      setStreaming(false);
    });

    ws.on('error', (msg) => {
      setStreaming(false);
      setError(msg.message || 'An error occurred');
    });

    return () => {
      ws.off('stream_start');
      ws.off('stream_chunk');
      ws.off('stream_end');
      ws.off('error');
    };
  }, [ws]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (message: string) => {
    setError('');
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    ws.send({ type: 'ask', pdfId: id, message });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-4 pb-4 border-b border-[hsl(var(--border))]">
        <Link to="/pdfs" className="text-sm text-[hsl(var(--muted-foreground))] hover:underline">
          &larr; Back
        </Link>
        <h1 className="text-lg font-medium truncate">{pdfTitle || 'Chat'}</h1>
        <span className={`ml-auto text-xs ${ws.connected ? 'text-green-500' : 'text-red-500'}`}>
          {ws.connected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        {messages.length === 0 && (
          <div className="text-center text-[hsl(var(--muted-foreground))] py-16">
            <p className="text-lg mb-2">Ask a question about this PDF</p>
            <p className="text-sm">The AI will use the document content to help you learn</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} content={msg.content} />
        ))}
        {error && (
          <div className="text-center text-sm text-[hsl(var(--destructive))] py-2">{error}</div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="pt-4 border-t border-[hsl(var(--border))]">
        <ChatInput onSend={handleSend} disabled={streaming || !ws.connected} />
      </div>
    </div>
  );
}
