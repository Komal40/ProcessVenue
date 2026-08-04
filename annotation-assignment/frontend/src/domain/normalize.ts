import { CleanTask, TaskStatus } from './types';

// Helper 1: Status Cleaning Function
export function normalizeStatus(rawStatus?: string): TaskStatus {
  if (!rawStatus) return 'todo';

  // Remove Lowercase & space 
  const clean = rawStatus.trim().toLowerCase();

  switch (clean) {
    case 'in_progress':
    case 'inprogress':
      return 'in_progress';
    case 'qa':
      return 'qa';
    case 'blocked':
      return 'blocked';
    case 'done':
      return 'done';
    case 'todo':
    default:
      return 'todo';
  }
}

// Helper 2: Date/Timestamp Cleaning Function
export function normalizeTimestamp(rawDate?: string | number): number {
  // Agar pehle se number hai
  if (typeof rawDate === 'number') {
    return isNaN(rawDate) ? Date.now() : rawDate;
  }

  // If ISO String ("2026-08-04T...") 
  if (typeof rawDate === 'string') {
    const parsed = Date.parse(rawDate); // Epoch ms me conversion
    return isNaN(parsed) ? Date.now() : parsed;
  }

  return Date.now(); // Fallback timestamp
}

// Helper 3: Count Cleaning Function
export function normalizeAnnotationCount(count?: string | number): number {
  if (typeof count === 'number') return isNaN(count) ? 0 : count;
  if (typeof count === 'string') {
    const parsed = parseInt(count, 10);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function normalizeTask(raw: any): CleanTask {
  const id = String(raw?.id || `fallback-${Math.random()}`);
  const title = String(raw?.title || `Task ${id}`);
  const status = normalizeStatus(raw?.status);
  const updatedAt = normalizeTimestamp(raw?.updatedAt);
  const annotationCount = normalizeAnnotationCount(raw?.annotationCount);
  const assignee = raw?.assignee && typeof raw.assignee === 'object' ? raw.assignee : null;
  const meta = raw?.meta && typeof raw.meta === 'object' ? raw.meta : {};

  // Type handling (Checking known types vs unknown video/other types)
  const rawType = String(raw?.type || '').toLowerCase();
  let type: CleanTask['type'] = 'unknown';

  if (['image', 'audio', 'text'].includes(rawType)) {
    type = rawType as CleanTask['type'];
  }

  return {
    id,
    title,
    type,
    rawType: raw?.type,
    status,
    assignee,
    annotationCount,
    updatedAt,
    meta,
  };
}