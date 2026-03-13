import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import PdfUpload from '../components/PdfUpload';

interface Pdf {
  _id: string;
  title: string;
  originalName: string;
  fileSize: number;
  uploadedAt: string;
}

export default function PdfList() {
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPdfs = async () => {
    try {
      const res = await api.get('/pdfs');
      setPdfs(res.data.pdfs);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPdfs(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this PDF?')) return;
    try {
      await api.delete(`/pdfs/${id}`);
      setPdfs((prev) => prev.filter((p) => p._id !== id));
    } catch {
      // handled by interceptor
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return <div className="animate-pulse">Loading PDFs...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My PDFs</h1>
      <PdfUpload onUploaded={fetchPdfs} />
      <div className="mt-6 space-y-3">
        {pdfs.length === 0 ? (
          <p className="text-[hsl(var(--muted-foreground))] text-center py-8">
            No PDFs uploaded yet. Upload one to get started.
          </p>
        ) : (
          pdfs.map((pdf) => (
            <div
              key={pdf._id}
              className="flex items-center justify-between p-4 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))]"
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{pdf.title}</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  {formatSize(pdf.fileSize)} &middot; {new Date(pdf.uploadedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <Link
                  to={`/pdfs/${pdf._id}/chat`}
                  className="text-sm px-3 py-1 bg-[hsl(var(--primary))] text-white rounded hover:opacity-90"
                >
                  Chat
                </Link>
                <button
                  onClick={() => handleDelete(pdf._id)}
                  className="text-sm text-[hsl(var(--destructive))] hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
