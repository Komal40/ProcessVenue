import { normalizeTask } from '../normalize';

describe('normalizeTask Domain Utility', () => {
  it('should transform raw API task payload into a CleanTask object', () => {
    const rawApiData = {
      id: 'task-100',
      title: 'Label Traffic Signs',
      type: 'bbox',
      status: 'in_progress',
    };

    const cleanTask = normalizeTask(rawApiData);

    expect(cleanTask.id).toBe('task-100');
    expect(cleanTask.status).toBe('in_progress');
  });
});