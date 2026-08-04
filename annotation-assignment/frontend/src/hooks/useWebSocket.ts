import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { taskUpdatedFromWS, annotationCreatedFromWS } from '../store/tasksSlice';
import { wsUrl } from '@/utils/baseUrl';

export function useWebSocket(url: string = wsUrl||'') {
  const dispatch = useDispatch();

  useEffect(() => {
    let ws: WebSocket | null = null;
    let retryTimeout: NodeJS.Timeout;

    const connect = () => {
      try {
        ws = new WebSocket(url);

        ws.onopen = () => {
          console.log('[WS] Connected to server successfully');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === 'TASK_UPDATED') {
              dispatch(taskUpdatedFromWS(data.payload));
            } else if (data.type === 'ANNOTATION_CREATED') {
              dispatch(annotationCreatedFromWS(data.payload));
            }
          } catch (parseError) {
            console.warn('[WS] Message parse error:', parseError);
          }
        };

        // Suppress browser Event object logging to prevent React Dev Overlay crash
        ws.onerror = () => {
          // Empty or silent handler allows standard onclose retry loop to safely take over
        };

        ws.onclose = () => {
          // Reconnect silently after 3 seconds if disconnected
          retryTimeout = setTimeout(() => {
            connect();
          }, 3000);
        };
      } catch (err) {
        // Handle sync initialization error safely
        retryTimeout = setTimeout(() => {
          connect();
        }, 3000);
      }
    };

    connect();

    return () => {
      clearTimeout(retryTimeout);
      if (ws) {
        ws.onclose = null; // Prevent reconnection trigger on unmount
        ws.close();
      }
    };
  }, [url, dispatch]);
}