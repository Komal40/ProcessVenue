export type StatusColor = 'success' | 'warning' | 'error' | 'info' | 'default';


export const formatStatus = (status: string): string => {
  if (!status) return '';
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};


export const getStatusColor = (status: string): StatusColor => {
  switch (status?.toLowerCase()) {
    case 'done':
    case 'completed':
      return 'success'; // Green
    case 'in_progress':
    case 'progress':
      return 'info'; // Light Blue / Cyan
    case 'blocked':
      return 'error'; // Red
    case 'todo':
    case 'pending':
      return 'warning'; // Amber / Orange
    default:
      return 'default';
  }
};