"use client";

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchTasks } from '../store/tasksSlice';
import { useWebSocket } from '../hooks/useWebSocket';
import { Container, Typography, Box, Alert } from '@mui/material';
import { TaskTable } from './TaskTable';
import { TaskDetailSidebar } from './TaskDetailSidebar';


export function DashboardView() {
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector((state: RootState) => state.tasks.status);
  const error = useSelector((state: RootState) => state.tasks.error);

  useWebSocket();

  useEffect(() => {
    dispatch(fetchTasks({ page: 1, pageSize: 20 }));
  }, [dispatch]);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Annotation Task Operations Console
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage, filter, and review real-time annotation tasks and AI automated summaries.
        </Typography>
      </Box>

      {status === 'failed' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Failed to fetch tasks. Please check if backend mock server is running on localhost.'}
        </Alert>
      )}

      <TaskTable />

      <TaskDetailSidebar />
    </Container>
  );
}