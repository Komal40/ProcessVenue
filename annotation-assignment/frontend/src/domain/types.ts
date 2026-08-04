
export type TaskStatus = 'todo' | 'in_progress' | 'qa' | 'blocked' | 'done';

// User structure
export interface User {
  id: string;
  name: string;
}

export interface CleanTask {
  id: string;
  title: string;
  type: 'image' | 'audio' | 'text' | 'unknown'; // Strictly categorized
  rawType?: string; // Original type string saved for safety
  status: TaskStatus;
  assignee: User | null;
  annotationCount: number; // Always number
  updatedAt: number; // Always epoch timestamp (milliseconds number) for easy sorting
  meta: Record<string, unknown>;
}