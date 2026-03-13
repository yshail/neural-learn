import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

interface Pdf {
  _id: string;
  title: string;
  uploadedAt: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [pdfCount, setPdfCount] = useState(0);
  const [recentPdfs, setRecentPdfs] = useState<Pdf[]>([]);

  useEffect(() => {
    api.get('/pdfs').then((res) => {
      setPdfCount(res.data.pdfs.length);
      setRecentPdfs(res.data.pdfs.slice(0, 3));
    }).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Welcome back, {user?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Link to="/pdfs" className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] transition-colors">
          <h3 className="font-medium mb-2">My PDFs</h3>
          <p className="text-2xl font-bold text-[hsl(var(--primary))] mb-1">{pdfCount}</p>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Upload and study your documents with AI</p>
        </Link>
        <Link to="/pdfs" className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] transition-colors">
          <h3 className="font-medium mb-2">AI Chat</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Open a PDF and click "Chat" to ask questions with AI</p>
        </Link>
        <Link to="/videos" className="p-6 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] transition-colors">
          <h3 className="font-medium mb-2">Video Lectures</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Interactive video playback with AI assistance</p>
        </Link>
      </div>

      {recentPdfs.length > 0 && (
        <div>
          <h2 className="text-lg font-medium mb-4">Recent Documents</h2>
          <div className="space-y-2">
            {recentPdfs.map((pdf) => (
              <Link
                key={pdf._id}
                to={`/pdfs/${pdf._id}/chat`}
                className="flex items-center justify-between p-4 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] transition-colors"
              >
                <span className="font-medium truncate">{pdf.title}</span>
                <span className="text-xs text-[hsl(var(--muted-foreground))] ml-4 shrink-0">
                  {new Date(pdf.uploadedAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
