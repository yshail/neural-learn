import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Welcome back, {user?.name}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))]">
          <h3 className="font-medium mb-2">My PDFs</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Upload and study your documents with AI assistance</p>
        </div>
        <div className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))]">
          <h3 className="font-medium mb-2">AI Chat</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Ask questions about your study materials</p>
        </div>
        <div className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))]">
          <h3 className="font-medium mb-2">Progress</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Track your learning journey</p>
        </div>
      </div>
    </div>
  );
}
