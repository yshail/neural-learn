import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { useWebSocket } from '../hooks/useWebSocket';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import PdfViewer from '../components/PdfViewer';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SelectedContext {
  text: string;
  pageNumber: number;
}

export default function PdfChat() {
  const { id } = useParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [pdfTitle, setPdfTitle] = useState('');
  const [error, setError] = useState('');
  const [selectedContext, setSelectedContext] = useState<SelectedContext | null>(null);
  const [panelWidth, setPanelWidth] = useState(50); // percentage
  const [llmOnline, setLlmOnline] = useState(false);
  const [llmModel, setLlmModel] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const streamingContentRef = useRef('');
  const isDraggingRef = useRef(false);
  const ws = useWebSocket();

  // Poll LLM status every 5s
  useEffect(() => {
    const checkLlm = () => {
      api.get('/llm/status').then((res) => {
        setLlmOnline(res.data.online);
        setLlmModel(res.data.models?.[0] || '');
      }).catch(() => setLlmOnline(false));
    };
    checkLlm();
    const interval = setInterval(checkLlm, 5000);
    return () => clearInterval(interval);
  }, []);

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

    ws.on('stream_end', () => setStreaming(false));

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
    const displayMessage = selectedContext
      ? `[Page ${selectedContext.pageNumber}: "${selectedContext.text.length > 80 ? selectedContext.text.slice(0, 80) + '...' : selectedContext.text}"]\n\n${message}`
      : message;
    setMessages((prev) => [...prev, { role: 'user', content: displayMessage }]);
    ws.send({
      type: 'ask',
      pdfId: id,
      message,
      selectedText: selectedContext?.text,
      pageNumber: selectedContext?.pageNumber,
    });
    setSelectedContext(null);
  };

  const handleTextSelect = useCallback((text: string, pageNumber: number) => {
    if (text.length > 2) {
      setSelectedContext({ text, pageNumber });
    }
  }, []);

  // Resizable divider
  const handleDividerMouseDown = () => {
    isDraggingRef.current = true;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setPanelWidth(Math.max(25, Math.min(75, pct)));
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="flex h-full -m-8 bg-[hsl(var(--background))]">
      {/* Left: PDF Viewer */}
      <div className="flex flex-col" style={{ width: `${panelWidth}%` }}>
        {/* PDF Header */}
        <div className="shrink-0 flex items-center gap-3 px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <Link
            to="/pdfs"
            className="p-1.5 rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-medium truncate">{pdfTitle || 'Loading...'}</h1>
            <p className="text-[11px] text-[hsl(var(--muted-foreground))]">Select text to ask about specific parts</p>
          </div>
        </div>
        {id && <PdfViewer pdfId={id} onTextSelect={handleTextSelect} />}
      </div>

      {/* Resizable Divider */}
      <div
        onMouseDown={handleDividerMouseDown}
        className="w-1 bg-[hsl(var(--border))] hover:bg-[hsl(var(--primary))] cursor-col-resize transition-colors shrink-0"
      />

      {/* Right: Chat */}
      <div className="flex flex-col" style={{ width: `${100 - panelWidth}%` }}>
        {/* Chat Header */}
        <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <div>
            <h2 className="text-sm font-medium">AI Chat</h2>
            <p className="text-[11px] text-[hsl(var(--muted-foreground))]">Ask questions about the document</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5" title={llmModel || 'No model loaded'}>
              <span className={`w-2 h-2 rounded-full ${llmOnline ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-[11px] text-[hsl(var(--muted-foreground))]">
                {llmOnline ? (llmModel ? llmModel.split('/').pop() : 'LLM Ready') : 'LLM Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-12 h-12 mb-4 rounded-2xl bg-[hsl(var(--primary)/0.1)] flex items-center justify-center">
                <svg className="w-6 h-6 text-[hsl(var(--primary))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium mb-1">Start a conversation</h3>
              <p className="text-xs text-[hsl(var(--muted-foreground))] max-w-xs mb-4">
                Select text in the PDF to ask about specific parts, or ask a general question.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Summarize this', 'Key concepts?', 'Explain page 1'].map((q) => (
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
            <div className="px-4 py-2">
              <div className="flex items-center gap-2 text-xs text-[hsl(var(--destructive))] bg-red-50 dark:bg-red-950/20 px-3 py-2 rounded-lg">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Selected text pill */}
        {selectedContext && (
          <div className="shrink-0 px-4 pt-2">
            <div className="flex items-start gap-2 px-3 py-2 bg-[hsl(var(--primary)/0.08)] border border-[hsl(var(--primary)/0.2)] rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[hsl(var(--primary))] mb-0.5">
                  Selected from page {selectedContext.pageNumber}
                </p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">
                  "{selectedContext.text}"
                </p>
              </div>
              <button
                onClick={() => setSelectedContext(null)}
                className="shrink-0 p-0.5 rounded hover:bg-[hsl(var(--muted))] transition-colors"
              >
                <svg className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="shrink-0 py-3">
          {!llmOnline && (
            <p className="text-[11px] text-center text-amber-500 mb-1">LM Studio is offline — start it and load a model to chat</p>
          )}
          <ChatInput onSend={handleSend} disabled={streaming || !ws.connected || !llmOnline} />
        </div>
      </div>
    </div>
  );
}
