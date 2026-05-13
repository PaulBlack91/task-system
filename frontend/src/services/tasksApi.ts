import type{ Task, TaskSummary, TaskTreeNode } from '../types/tasks';

export type TaskInput = {
  title: string;
  description: string;
  status?: Task['status'];
  urgency?: Task['urgency'];
  estimate?: number | null;
  metadata?: Record<string, unknown> | null;
  parentId?: string | null;
};

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(payload.message)) {
      return payload.message.join(', ');
    }
    if (payload.message) {
      return payload.message;
    }
  } catch {
    return `Request failed with status ${response.status}`;
  }

  return `Request failed with status ${response.status}`;
};

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  return response.json() as Promise<T>;
};

export const tasksApi = {
  getTasks: () => request<TaskTreeNode[]>('/tasks'),
  getTask: (id: string) => request<TaskTreeNode>(`/tasks/${id}`),
  createTask: (payload: TaskInput) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTask: (id: string, payload: Partial<TaskInput>) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteTask: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const message = await parseErrorMessage(response);
      throw new Error(message);
    }
  },
  getSummary: () => request<TaskSummary>('/tasks/summary'),
};
