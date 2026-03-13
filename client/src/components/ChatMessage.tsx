import { useState, useMemo } from 'react';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

interface ParsedBlock {
  type: 'think' | 'text';
  content: string;
}

function parseThinkBlocks(content: string): ParsedBlock[] {
  const blocks: ParsedBlock[] = [];
  const regex = /<think>([\s\S]*?)(<\/think>|$)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content)) !== null) {
    // Text before <think>
    if (match.index > lastIndex) {
      const text = content.slice(lastIndex, match.index).trim();
      if (text) blocks.push({ type: 'text', content: text });
    }
    blocks.push({ type: 'think', content: match[1].trim() });
    lastIndex = regex.lastIndex;
  }

  // Remaining text after last </think>
  if (lastIndex < content.length) {
    const text = content.slice(lastIndex).trim();
    if (text) blocks.push({ type: 'text', content: text });
  }

  return blocks.length > 0 ? blocks : [{ type: 'text', content }];
}

function ThinkBlock({ content, isStreaming }: { content: string; isStreaming?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  // Auto-expand while streaming, collapse when done
  const isOpen = isStreaming || expanded;

  return (
    <div className="my-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
      >
        <svg
          className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-90' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="font-medium">
          {isStreaming ? 'Thinking...' : 'Thought process'}
        </span>
        {isStreaming && (
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[hsl(var(--primary))] animate-pulse" />
        )}
      </button>
      {isOpen && (
        <div className="mt-2 ml-5 pl-3 border-l-2 border-[hsl(var(--border))] text-xs text-[hsl(var(--muted-foreground))] whitespace-pre-wrap leading-relaxed">
          {content}
        </div>
      )}
    </div>
  );
}

function formatText(text: string) {
  // Basic markdown: **bold**, `code`, ```code blocks```
  const parts: (string | JSX.Element)[] = [];
  let remaining = text;
  let key = 0;

  // Code blocks
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIdx = 0;
  let match;

  while ((match = codeBlockRegex.exec(remaining)) !== null) {
    if (match.index > lastIdx) {
      parts.push(formatInline(remaining.slice(lastIdx, match.index), key++));
    }
    parts.push(
      <pre key={key++} className="my-2 p-3 bg-[hsl(var(--background))] rounded-md overflow-x-auto text-xs">
        <code>{match[2].trim()}</code>
      </pre>
    );
    lastIdx = codeBlockRegex.lastIndex;
  }

  if (lastIdx < remaining.length) {
    parts.push(formatInline(remaining.slice(lastIdx), key++));
  }

  return parts;
}

function formatInline(text: string, key: number) {
  // Split by inline code, bold, then render
  const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <span key={key}>
      {segments.map((seg, i) => {
        if (seg.startsWith('`') && seg.endsWith('`')) {
          return <code key={i} className="px-1.5 py-0.5 bg-[hsl(var(--background))] rounded text-xs font-mono">{seg.slice(1, -1)}</code>;
        }
        if (seg.startsWith('**') && seg.endsWith('**')) {
          return <strong key={i} className="font-semibold">{seg.slice(2, -2)}</strong>;
        }
        return seg;
      })}
    </span>
  );
}

export default function ChatMessage({ role, content, isStreaming }: Props) {
  const isUser = role === 'user';
  const blocks = useMemo(() => isUser ? null : parseThinkBlocks(content), [content, isUser]);

  // Check if currently streaming inside a think block (has <think> but no </think> yet)
  const isThinking = isStreaming && content.includes('<think>') && !content.includes('</think>');

  return (
    <div className={`py-6 ${isUser ? '' : ''}`}>
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
            isUser
              ? 'bg-[hsl(var(--primary))] text-white'
              : 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
          }`}>
            {isUser ? 'U' : 'AI'}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1">
              {isUser ? 'You' : 'NeuralLearn'}
            </div>

            {isUser ? (
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{content}</div>
            ) : (
              <div className="text-sm leading-relaxed">
                {blocks?.map((block, i) => {
                  if (block.type === 'think') {
                    return (
                      <ThinkBlock
                        key={i}
                        content={block.content}
                        isStreaming={isThinking && i === blocks.length - 1}
                      />
                    );
                  }
                  return <div key={i} className="whitespace-pre-wrap">{formatText(block.content)}</div>;
                })}
                {isStreaming && !content && (
                  <div className="flex gap-1 py-1">
                    <span className="w-2 h-2 rounded-full bg-[hsl(var(--muted-foreground))] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[hsl(var(--muted-foreground))] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[hsl(var(--muted-foreground))] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
