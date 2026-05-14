export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskUrgency = 'low' | 'medium' | 'high' | 'very_high' | 'critical';

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  urgency: TaskUrgency;
  estimate?: number | null;
  metadata?: Record<string, unknown> | null;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskTreeNode = Task & {
  children: TaskTreeNode[];
};

export type TaskSummary = {
  byStatus: Record<TaskStatus, number>;
  totalEstimate: number;
};
