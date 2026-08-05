import tasksReducer, {
  selectTask,
  taskUpdatedFromWS,
  fetchTasks,
} from '../tasksSlice';
import { CleanTask } from '../../domain/types';

describe('tasksSlice Reducer Unit Tests', () => {
  const initialState = {
    ids: [],
    entities: {},
    status: 'idle' as const,
    error: null,
    total: 0,
    page: 1,
    pageSize: 20,
    selectedTaskId: null,
  };

  const sampleTask: CleanTask = {
    id: 'task-1',
    title: 'Traffic Sign Labeling',
    type: 'image',     
    status: 'todo',
    assignee: null,
    annotationCount: 0,
    updatedAt: Date.now(),
    meta: {}
  };

  it('should return initial state when an unknown action is passed', () => {
    expect(tasksReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual(initialState);
  });

  it('should handle selectTask action correctly', () => {
    const state = tasksReducer(initialState, selectTask('task-1'));
    expect(state.selectedTaskId).toBe('task-1');
  });

  it('should update task status on WebSocket event', () => {
    const preloadedState = {
      ...initialState,
      ids: ['task-1'],
      entities: { 'task-1': { ...sampleTask} },
    };

    const state = tasksReducer(
      preloadedState,
      taskUpdatedFromWS({ id: 'task-1', status: 'done' })
    );

    expect(state.entities['task-1']?.status).toBe('done');
  });
});