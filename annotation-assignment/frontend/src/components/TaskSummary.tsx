import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import DOMPurify from 'dompurify';
import { baseUrl } from '@/utils/baseUrl';

interface TaskSummaryProps {
  taskId: string;
}

export const TaskSummary: React.FC<TaskSummaryProps> = ({ taskId }) => {
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) return;

    setSummary('');
    setLoading(true);
    setError(null);

    // EventSource setup for SSE (Server-Sent Events) stream
    const eventSource = new EventSource(`${baseUrl}/api/tasks/${taskId}/summary`);

    eventSource.onmessage = (event) => {
      // Chunk-by-chunk stream update
      setSummary((prev) => prev + event.data);
      setLoading(false);
    };

    eventSource.onerror = (err) => {
      console.error('SSE Error:', err);
      setError('Failed to load task summary stream');
      setLoading(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [taskId]);

  // XSS Sanitization step before rendering
  const cleanSummary = DOMPurify.sanitize(summary, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'code', 'pre', 'blockquote'],
    ALLOWED_ATTR: ['href', 'target'],
  });

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm mt-4">
      <h3 className="text-lg font-bold mb-2">AI Task Summary (Live Stream)</h3>
      {loading && !summary && <p className="text-gray-500 animate-pulse">Connecting to stream...</p>}
      {error && <p className="text-red-500">{error}</p>}
      
      <div className="prose max-w-none">
        <ReactMarkdown>{cleanSummary}</ReactMarkdown>
      </div>
    </div>
  );
};