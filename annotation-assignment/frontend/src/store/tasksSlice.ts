import { createSlice, createEntityAdapter, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CleanTask } from '../domain/types';
import { normalizeTask } from '../domain/normalize';
import { RootState } from './store';
import { baseUrl } from '@/utils/baseUrl';

// 1. Adapter Setup
export const tasksAdapter = createEntityAdapter({
  selectId: (task: CleanTask) => task.id,
  sortComparer: (a: CleanTask, b: CleanTask) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
});

// 2. AsyncThunk for Fetching Tasks
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async ({ page, pageSize }: { page: number; pageSize: number }) => {
    
    const res = await fetch(`${baseUrl}/api/tasks?page=${page}&pageSize=${pageSize}`);
    
    if (!res.ok) throw new Error('Failed to fetch tasks');
    
    const data = await res.json();
    const cleanItems: CleanTask[] = data.items.map((item: any) => normalizeTask(item));
    
    return {
      items: cleanItems,
      total: data.total,
      page: data.page,
    };
  }
);

// 3. Slice Definition
const tasksSlice = createSlice({
  name: 'tasks',
  initialState: tasksAdapter.getInitialState({
    status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
    error: null as string | null,
    total: 0,
    page: 1,
    pageSize: 20,
    selectedTaskId: null as string | null,
  }),
  reducers: {
    selectTask(state, action: PayloadAction<string | null>) {
      state.selectedTaskId = action.payload;
    },
    taskUpdatedFromWS(
      state, 
      action: PayloadAction<{ id: string; status?: string; updatedAt?: number; assignee?: any }>
    ) {
      const existing = state.entities[action.payload.id];
      if (existing) {
        if (action.payload.status) {
          existing.status = normalizeTask({ status: action.payload.status }).status;
        }
        if (action.payload.assignee !== undefined) {
          existing.assignee = action.payload.assignee;
        }
        if (action.payload.updatedAt) {
          existing.updatedAt = action.payload.updatedAt;
        }
      } else {
        tasksAdapter.addOne(state, normalizeTask(action.payload));
      }
    },
    annotationCreatedFromWS(state, action: PayloadAction<{ taskId: string }>) {
      const existing = state.entities[action.payload.taskId];
      if (existing) {
        existing.annotationCount += 1;
        existing.updatedAt = Date.now();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.total = action.payload.total;
        state.page = action.payload.page;
        tasksAdapter.upsertMany(state, action.payload.items);
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Error occurred';
      });
  },
});

export const { selectTask, taskUpdatedFromWS, annotationCreatedFromWS } = tasksSlice.actions;

export const { selectAll: selectAllTasks, selectById: selectTaskById } =
  tasksAdapter.getSelectors((state: RootState) => state.tasks);

export default tasksSlice.reducer;