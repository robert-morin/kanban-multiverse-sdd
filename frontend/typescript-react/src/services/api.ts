import type { Board, Task, TechnologyMetadata, WorkflowState } from '../types';

export function resolveApiUrl(path: string): string {
  return `${import.meta.env.VITE_BACKEND_BASE_URL || ''}${path}`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(resolveApiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  return undefined as T;
}

export const api = {
  async getHealth(): Promise<{ status: 'ok' | 'not_ready' }> {
    return request<{ status: 'ok' | 'not_ready' }>('/api/v1/health');
  },

  async getMetadata(): Promise<TechnologyMetadata> {
    return request<TechnologyMetadata>('/api/v1/metadata');
  },

  async getBoard(): Promise<Board> {
    return request<Board>('/api/v1/board');
  },

  async listTasks(): Promise<Task[]> {
    return request<Task[]>('/api/v1/tasks');
  },

  async createTask(task: { title: string; description?: string; tags?: string[] }): Promise<Task> {
    return request<Task>('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify({ ...task, title: task.title.trim() }),
    });
  },

  async updateTask(id: number, task: Partial<Task>): Promise<Task> {
    return request<Task>(`/api/v1/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    });
  },

  async moveTask(id: number, state: WorkflowState): Promise<Task> {
    return request<Task>(`/api/v1/tasks/${id}/state`, {
      method: 'PUT',
      body: JSON.stringify({ state }),
    });
  },

  async deleteTask(id: number): Promise<void> {
    await request<void>(`/api/v1/tasks/${id}`, { method: 'DELETE' });
  },
};
