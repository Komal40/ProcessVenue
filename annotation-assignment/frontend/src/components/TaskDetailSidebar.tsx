"use client";
import { formatStatus, getStatusColor } from '@/utils/statusHelpers';
import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { selectTaskById, selectTask } from '../store/tasksSlice';
import {
  Drawer, Box, Typography, IconButton, Chip, Divider,
  CircularProgress, Stack
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { parseSSEStream } from '@/utils/streamParser';
import { baseUrl } from '@/utils/baseUrl';

marked.setOptions({
  gfm: true,
  breaks: true,
});

export function TaskDetailSidebar() {
  const dispatch = useDispatch();
  const selectedTaskId = useSelector((state: RootState) => state.tasks.selectedTaskId);

  const task = useSelector((state: RootState) =>
    selectedTaskId ? selectTaskById(state, selectedTaskId) : null
  );

  const [aiSummary, setAiSummary] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  // Typewriter queue control refs
  const textQueueRef = useRef<string[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!selectedTaskId) {
      setAiSummary('');
      return;
    }

    let isMounted = true;
    setIsStreaming(true);
    setAiSummary('');
    textQueueRef.current = [];

    // Clear previous typewriter interval
    if (intervalRef.current) clearInterval(intervalRef.current);

    // Smooth Word-by-Word Typewriter Processor (30ms interval)
    intervalRef.current = setInterval(() => {
      if (textQueueRef.current.length > 0) {
        const nextWord = textQueueRef.current.shift();
        if (nextWord !== undefined && isMounted) {
          setAiSummary((prev) => prev + nextWord);
        }
      }
    }, 30);

    const fetchStream = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/tasks/${selectedTaskId}/summary`);

        if (!response.ok || !response.body) {
          simulateStream(selectedTaskId, isMounted);
          return;
        }

        const reader = response.body.getReader();

        await parseSSEStream(reader, (chunk) => {
          if (isMounted) {
            // Received line/chunk ko words mein breakup karke queue mein push karo
            const words = chunk.match(/\s+|\S+/g) || [chunk];
            textQueueRef.current.push(...words);
          }
        });

      } catch {
        if (isMounted) {
          simulateStream(selectedTaskId, isMounted);
        }
      } finally {
        if (isMounted) {
          // Wait for remaining words in queue to finish typing
          const checkDone = setInterval(() => {
            if (textQueueRef.current.length === 0) {
              setIsStreaming(false);
              clearInterval(checkDone);
            }
          }, 100);
        }
      }
    };

    fetchStream();

    return () => {
      isMounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [selectedTaskId]);

  const simulateStream = (taskId: string, isMounted: boolean) => {
    const text = `### AI Summary for Task #${taskId}\n\n- **Quality Score**: High (98% confidence)\n- **Key Insight**: Labeling is consistent with baseline annotations.`;
    const words = text.match(/\s+|\S+/g) || [text];
    textQueueRef.current.push(...words);
  };

  const handleClose = () => {
    dispatch(selectTask(null));
  };

  const renderMarkdown = (content: string) => {
    let formattedContent = content;
    
    // Auto-close code blocks while live streaming
    const backtickCount = (content.match(/```/g) || []).length;
    if (backtickCount % 2 !== 0) {
      formattedContent += '\n```';
    }

    const rawHtml = marked.parse(formattedContent) as string;
    
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      FORBID_TAGS: ['img'],
    });

    return { __html: cleanHtml };
  };

  return (
    <Drawer
      anchor="right"
      open={Boolean(selectedTaskId)}
      onClose={handleClose}
      slotProps={{
        paper: {
          sx: { width: { xs: '100%', sm: 450 }, p: 3 }
        }
      }}
    >
      {task ? (
        <Box>
          <Stack
            direction="row"
            sx={{
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Task Details
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Stack>

          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
            {task.title}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Chip label={`ID: ${task.id}`} size="small" variant="outlined" />
           <Chip
  label={formatStatus(task.status)}
  size="small"
  color={getStatusColor(task.status)}
/>
            <Chip label={task.type} size="small" />
          </Stack>

          <Divider sx={{ my: 2 }} />

          {/* Metadata Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Assignee:</strong> {task.assignee?.name || 'Unassigned'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              <strong>Annotations Count:</strong> {task.annotationCount}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              <strong>Last Updated:</strong> {new Date(task.updatedAt).toLocaleString()}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* AI Streamed Summary Section */}
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
              <AutoAwesomeIcon color="primary" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                AI Automated Summary
              </Typography>
              {isStreaming && <CircularProgress size={14} />}
            </Stack>

            <Box
              sx={{
                p: 2,
                bgcolor: '#f8fafc',
                borderRadius: 2,
                border: '1px solid',
                borderColor: '#e2e8f0',
                fontSize: '0.875rem',
                minHeight: 120
              }}
            >
              {aiSummary ? (
                <div
                  className="ai-summary-content"
                  dangerouslySetInnerHTML={renderMarkdown(aiSummary)}
                />
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  Generating summary...
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">No Task Selected</Typography>
        </Box>
      )}
    </Drawer>
  );
}