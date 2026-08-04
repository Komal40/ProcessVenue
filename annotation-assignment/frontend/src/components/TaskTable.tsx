"use client";

import React, { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { selectAllTasks, selectTask } from '../store/tasksSlice';
import { formatStatus, getStatusColor } from '@/utils/statusHelpers';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';
import { CleanTask } from '../domain/types';
import { Chip, Box } from '@mui/material';

export interface TaskTableProps {
  data?: CleanTask[];
  isLoading?: boolean;
  selectedTaskId?: string | null;
  onSelectTask?: (id: string) => void;
}

export function TaskTable({
  data: propData,
  isLoading: propIsLoading,
  selectedTaskId: propSelectedTaskId,
  onSelectTask,
}: TaskTableProps = {}) {
  const dispatch = useDispatch();

  // 1. Clean Redux Selectors
  const reduxTasks = useSelector(selectAllTasks);
  const reduxIsLoading = useSelector((state: RootState) => state.tasks.status === 'loading');
  const reduxSelectedTaskId = useSelector((state: RootState) => state.tasks.selectedTaskId);

  // 2. Priority Props Fallback
  const tasks = propData ?? reduxTasks ?? [];
  const isLoading = propIsLoading ?? reduxIsLoading;
  const selectedTaskId = propSelectedTaskId ?? reduxSelectedTaskId;

  // 3. Selection Event Handler
  const handleSelectTask = (id: string) => {
    if (onSelectTask) {
      onSelectTask(id);
    } else {
      dispatch(selectTask(id));
    }
  };

  // 4. Memoized Column Definitions
  const columns = useMemo<MRT_ColumnDef<CleanTask>[]>(
    () => [
      { accessorKey: 'id', header: 'Task ID', size: 90 },
      { accessorKey: 'title', header: 'Title', size: 150 },
      {
        accessorKey: 'type',
        header: 'Type',
        size: 100,
        Cell: ({ cell }) => (
          <Box component="span" sx={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
            {cell.getValue<string>()}
          </Box>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 120,
        Cell: ({ cell }) => {
          const val = cell.getValue<string>();
          return (
            <Chip
              label={formatStatus(val)}
              size="small"
              color={getStatusColor(val)}
            />
          );
        },
      },
      {
        accessorFn: (row) => row.assignee?.name || 'Unassigned',
        id: 'assignee',
        header: 'Assignee',
        size: 130,
      },
      { accessorKey: 'annotationCount', header: 'Annotations', size: 110 },
      {
        accessorKey: 'updatedAt',
        header: 'Last Updated',
        size: 180,
        Cell: ({ cell }) => {
          const val = cell.getValue<number | string>();
          return val ? new Date(val).toLocaleString() : 'N/A';
        },
      },
    ],
    []
  );

  return (
    <MaterialReactTable
      columns={columns}
      data={tasks}
      state={{ isLoading }}
      enableGlobalFilter={true}
      enableSorting={true}
      enablePagination={true}
      muiTableBodyRowProps={({ row }) => ({
        onClick: () => handleSelectTask(row.original.id),
        selected: row.original.id === selectedTaskId,
        sx: { cursor: 'pointer' },
      })}
    />
  );
}