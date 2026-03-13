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

    api.get(`/pdfs/${id}`).then((res) => setPdfTitle(res.data.pdf.title)).catch(() => {});
    api.get(`/chats/${id}`).then((res) => {
      if (res.data.messages) setMessages(res.data.messages);
    }).catch(() => {});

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
    <div className="flex flex-col h-screen bg-[hsl(var(--background))]">
      {/* Header */}
      <div className="shrink-0 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link
            to="/pdfs"
            className="p-1.5 rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-medium truncate">{pdfTitle || 'Chat'}</h1>
            <p className="text-[11px] text-[hsl(var(--muted-foreground))]">PDF Study Assistant</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${ws.connected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-[11px] text-[hsl(var(--muted-foreground))]">
              {ws.connected ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-14 h-14 mb-5 rounded-2xl bg-[hsl(var(--primary)/0.1)] flex items-center justify-center">
              <svg className="w-7 h-7 text-[hsl(var(--primary))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-lg font-medium mb-2">Chat with your PDF</h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-sm">
              Ask questions about <span className="font-medium text-[hsl(var(--foreground))]">{pdfTitle}</span> and get AI-powered answers based on the document content.
            </p>
            <div className="flex flex-wrap gap-2 mt-6 justify-center">
              {['Summarize this document', 'What are the key concepts?', 'Explain the main argument'].map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  disabled={!ws.connected}
                  className="px-3 py-1.5 text-xs border border-[hsl(var(--border))] rounded-full hover:bg-[hsl(var(--muted))] transition-colors disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage
            key={i}
            role={msg.role}
            content={msg.content}
            isStreaming={streaming && i === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}

        {error && (
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-[hsl(var(--destructive))] bg-red-50 dark:bg-red-950/20 px-4 py-3 rounded-lg">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 py-4 bg-gradient-to-t from-[hsl(var(--background))] via-[hsl(var(--background))] to-transparent">
        <ChatInput onSend={handleSend} disabled={streaming || !ws.connected} />
      </div>
    </div>
  );
}
