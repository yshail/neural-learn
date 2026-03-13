import { useState, useRef, DragEvent } from 'react';
import api from '../lib/api';

interface Props {
  onUploaded: () => void;
}

export default function PdfUpload({ onUploaded }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are allowed');
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      await api.post('/pdfs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      onUploaded();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        dragging
          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.05)]'
          : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary)/0.5)]'
      }`}
    >
      <input ref={inputRef} type="file" accept=".pdf" onChange={handleSelect} className="hidden" />
      {uploading ? (
        <div>
          <p className="text-sm mb-2">Uploading... {progress}%</p>
          <div className="w-full bg-[hsl(var(--muted))] rounded-full h-2">
            <div
              className="bg-[hsl(var(--primary))] h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Drag & drop a PDF here, or click to browse
          </p>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Max 50MB</p>
        </div>
      )}
      {error && <p className="text-sm text-[hsl(var(--destructive))] mt-2">{error}</p>}
    </div>
  );
}
