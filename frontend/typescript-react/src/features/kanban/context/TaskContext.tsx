import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../../../services/api';
import type { Board, Task, TechnologyMetadata, ViewMode, WorkflowState } from '../../../types';

interface TaskContextValue {
  tasks: Task[];
  board: Board | null;
  metadata: TechnologyMetadata | null;
  loading: boolean;
  error: string | null;
  viewMode: ViewMode;
  setViewMode: (value: ViewMode) => void;
  loadBoard: () => Promise<void>;
  createTask: (payload: { title: string; description?: string; tags?: string[] }) => Promise<void>;
  updateTask: (id: number, payload: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  moveTask: (id: number, state: WorkflowState) => Promise<void>;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [board, setBoard] = useState<Board | null>(null);
  const [metadata, setMetadata] = useState<TechnologyMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('board');

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [boardResponse, metadataResponse] = await Promise.all([api.getBoard(), api.getMetadata()]);
      setBoard(boardResponse);
      setTasks(boardResponse.tasks);
      setMetadata({
        frontendName: 'React',
        frontendFrameworkVersion: '19.x',
        frontendApplicationVersion: import.meta.env.VITE_FRONTEND_APP_VERSION || '1.0.0-preview',
        backendName: metadataResponse.backendName,
        backendFrameworkVersion: metadataResponse.backendFrameworkVersion,
        backendApplicationVersion: metadataResponse.backendApplicationVersion,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load kanban board');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (payload: { title: string; description?: string; tags?: string[] }) => {
    const created = await api.createTask(payload);
    setTasks((current) => [...current, created]);
    if (board) {
      setBoard({ ...board, tasks: [...board.tasks, created] });
    }
  }, [board]);

  const updateTask = useCallback(async (id: number, payload: Partial<Task>) => {
    const updated = await api.updateTask(id, payload);
    setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    if (board) {
      setBoard({ ...board, tasks: board.tasks.map((task) => (task.id === id ? updated : task)) });
    }
  }, [board]);

  const deleteTask = useCallback(async (id: number) => {
    await api.deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
    if (board) {
      setBoard({ ...board, tasks: board.tasks.filter((task) => task.id !== id) });
    }
  }, [board]);

  const moveTask = useCallback(async (id: number, state: WorkflowState) => {
    const updated = await api.moveTask(id, state);
    setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    if (board) {
      setBoard({ ...board, tasks: board.tasks.map((task) => (task.id === id ? updated : task)) });
    }
  }, [board]);

  const value = useMemo(() => ({
    tasks,
    board,
    metadata,
    loading,
    error,
    viewMode,
    setViewMode,
    loadBoard,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
  }), [tasks, board, metadata, loading, error, viewMode, loadBoard, createTask, updateTask, deleteTask, moveTask]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTaskContext must be used within TaskProvider');
  return context;
}
