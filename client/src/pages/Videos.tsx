export default function Videos() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Video Lectures</h1>
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 mb-4 rounded-full bg-[hsl(var(--muted))] flex items-center justify-center">
          <svg className="w-8 h-8 text-[hsl(var(--muted-foreground))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-medium mb-2">Coming Soon</h2>
        <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-md">
          Interactive video lectures with AI-powered timestamped explanations, auto-generated quizzes, and searchable transcripts. This feature is planned for Phase 2.
        </p>
      </div>
    </div>
  );
}
