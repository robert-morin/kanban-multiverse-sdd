import { computed, ref } from 'vue';
import { api } from '../../../services/api';
import type { Board, Task, TechnologyMetadata, ViewMode, WorkflowState } from '../../../types';

export function useKanban() {
  const tasks = ref<Task[]>([]);
  const board = ref<Board | null>(null);
  const metadata = ref<TechnologyMetadata | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const viewMode = ref<ViewMode>('board');

  async function loadBoard() {
    loading.value = true;
    error.value = null;
    try {
      const [boardResponse, metadataResponse] = await Promise.all([api.getBoard(), api.getMetadata()]);
      board.value = boardResponse;
      tasks.value = boardResponse.tasks;
      metadata.value = {
        frontendName: 'Vue',
        frontendFrameworkVersion: '3.x',
        frontendApplicationVersion: import.meta.env.VITE_FRONTEND_APP_VERSION || '1.0.0-preview',
        backendName: metadataResponse.backendName,
        backendFrameworkVersion: metadataResponse.backendFrameworkVersion,
        backendApplicationVersion: metadataResponse.backendApplicationVersion,
      };
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to load kanban board';
    } finally {
      loading.value = false;
    }
  }

  async function createTask(payload: { title: string; description?: string; tags?: string[] }) {
    const created = await api.createTask(payload);
    tasks.value = [...tasks.value, created];
    if (board.value) {
      board.value = { ...board.value, tasks: [...board.value.tasks, created] };
    }
  }

  async function updateTask(id: number, payload: Partial<Task>) {
    const updated = await api.updateTask(id, payload);
    tasks.value = tasks.value.map((task) => (task.id === id ? updated : task));
    if (board.value) {
      board.value = { ...board.value, tasks: board.value.tasks.map((task) => (task.id === id ? updated : task)) };
    }
  }

  async function moveTask(id: number, state: WorkflowState) {
    const updated = await api.moveTask(id, state);
    tasks.value = tasks.value.map((task) => (task.id === id ? updated : task));
    if (board.value) {
      board.value = { ...board.value, tasks: board.value.tasks.map((task) => (task.id === id ? updated : task)) };
    }
  }

  async function deleteTask(id: number) {
    await api.deleteTask(id);
    tasks.value = tasks.value.filter((task) => task.id !== id);
    if (board.value) {
      board.value = { ...board.value, tasks: board.value.tasks.filter((task) => task.id !== id) };
    }
  }

  return {
    tasks: computed(() => tasks.value),
    board: computed(() => board.value),
    metadata: computed(() => metadata.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    viewMode: computed(() => viewMode.value),
    setViewMode: (value: ViewMode) => {
      viewMode.value = value;
    },
    setError: (message: string) => {
      error.value = message;
    },
    loadBoard,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
  };
}
