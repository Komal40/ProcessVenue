import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { taskUpdatedFromWS, annotationCreatedFromWS } from '../store/tasksSlice';
import { baseUrl } from '@/utils/baseUrl';

export const useWebSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const currentBaseUrl = baseUrl || 'http://localhost:4000';
    const wsUrl = currentBaseUrl.replace(/^http/, 'ws');
    const ws = new WebSocket(`${wsUrl}/ws`);

    ws.onopen = () => {
      console.log('✅ WebSocket Connected to', wsUrl);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'TASK_UPDATED') {
          dispatch(taskUpdatedFromWS(data.payload));
        } else if (data.type === 'ANNOTATION_CREATED') {
          dispatch(annotationCreatedFromWS(data.payload));
        }
      } catch (err) {
        console.error('Failed to parse WS message:', err);
      }
    };

    ws.onerror = (error) => {
      if (ws.readyState !== WebSocket.CLOSED) {
        console.error('WebSocket Error:', error);
      }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    };
  }, [dispatch]);
};