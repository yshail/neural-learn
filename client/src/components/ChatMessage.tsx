interface Props {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatMessage({ role, content }: Props) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[80%] px-4 py-3 rounded-lg text-sm whitespace-pre-wrap ${
          isUser
            ? 'bg-[hsl(var(--primary))] text-white'
            : 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
        }`}
      >
        {content}
      </div>
    </div>
  );
}
