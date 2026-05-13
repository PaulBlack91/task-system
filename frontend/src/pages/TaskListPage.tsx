import { useEffect, useMemo, useState } from 'react';

import { TaskForm, type TaskFormValues } from '../components/TaskForm';
import { TaskTree } from '../components/TaskTree';
import { tasksApi } from '../services/tasksApi';
import type {
  TaskStatus,
  TaskSummary,
  TaskTreeNode,
  TaskUrgency,
} from '../types/tasks';

const emptySummary: TaskSummary = {
  byStatus: {
    todo: 0,
    in_progress: 0,
    done: 0,
  },
  totalEstimate: 0,
};

const statusOptions: Array<{ value: TaskStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const urgencyOptions: Array<{ value: TaskUrgency | 'all'; label: string }> = [
  { value: 'all', label: 'All urgency levels' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const cardStyles: Record<string, string> = {
  todo: 'border-amber-200 bg-amber-50 text-amber-900',
  in_progress: 'border-blue-200 bg-blue-50 text-blue-900',
  done: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  total: 'border-slate-900 bg-slate-900 text-white',
};

const matchesFilters = (
  task: TaskTreeNode,
  statusFilter: TaskStatus | 'all',
  urgencyFilter: TaskUrgency | 'all',
): boolean => {
  const statusMatch = statusFilter === 'all' || task.status === statusFilter;
  const urgencyMatch =
    urgencyFilter === 'all' || task.urgency === urgencyFilter;

  return statusMatch && urgencyMatch;
};

const filterTree = (
  tasks: TaskTreeNode[],
  statusFilter: TaskStatus | 'all',
  urgencyFilter: TaskUrgency | 'all',
): TaskTreeNode[] => {
  return tasks
    .map((task) => {
      const filteredChildren = filterTree(
        task.children,
        statusFilter,
        urgencyFilter,
      );
      const selfMatches = matchesFilters(task, statusFilter, urgencyFilter);

      if (!selfMatches && filteredChildren.length === 0) {
        return null;
      }

      return {
        ...task,
        children: filteredChildren,
      };
    })
    .filter((task): task is TaskTreeNode => task !== null);
};

export function TaskListPage() {
  const [listState, setListState] = useState<{
    requested: boolean;
    tasks: TaskTreeNode[];
    summary: TaskSummary;
    error: string | null;
  }>({
    requested: false,
    tasks: [],
    summary: emptySummary,
    error: null,
  });
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<TaskUrgency | 'all'>('all');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [tasksResponse, summaryResponse] = await Promise.all([
          tasksApi.getTasks(),
          tasksApi.getSummary(),
        ]);

        if (active) {
          setListState({
            requested: true,
            tasks: tasksResponse,
            summary: summaryResponse,
            error: null,
          });
        }
      } catch (err) {
        if (active) {
          setListState((prev) => ({
            ...prev,
            requested: true,
            error: err instanceof Error ? err.message : 'Unable to load tasks',
          }));
        }
      }
    };

    void fetchData();

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (values: TaskFormValues) => {
    setSubmitting(true);
    setFormError(null);

    try {
      await tasksApi.createTask({
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        urgency: values.urgency,
        estimate: values.estimate.trim() === '' ? null : Number(values.estimate),
      });

      const [tasksResponse, summaryResponse] = await Promise.all([
        tasksApi.getTasks(),
        tasksApi.getSummary(),
      ]);
      setListState({
        requested: true,
        tasks: tasksResponse,
        summary: summaryResponse,
        error: null,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTasks = useMemo(
    () => filterTree(listState.tasks, statusFilter, urgencyFilter),
    [listState.tasks, statusFilter, urgencyFilter],
  );

  const isLoading = !listState.requested && listState.error === null;

  return (
    <div className="space-y-6 fade-rise">
      <section className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
          Overview
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">
          Team Task Board
        </h1>
        <p className="text-base text-slate-600">
          Monitor progress, urgency, and estimated effort across nested tasks.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className={`rounded-2xl border p-4 ${cardStyles.todo}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">Todo</p>
          <p className="mt-2 text-3xl font-semibold">
            {listState.summary.byStatus.todo}
          </p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardStyles.in_progress}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">
            In progress
          </p>
          <p className="mt-2 text-3xl font-semibold">
            {listState.summary.byStatus.in_progress}
          </p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardStyles.done}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">Done</p>
          <p className="mt-2 text-3xl font-semibold">
            {listState.summary.byStatus.done}
          </p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardStyles.total}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">
            Total effort
          </p>
          <p className="mt-2 text-3xl font-semibold">
            {listState.summary.totalEstimate}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Create task
          </p>
          <h2 className="text-xl font-semibold text-slate-900">New task</h2>
        </div>
        <TaskForm
          submitLabel="Create task"
          busy={submitting}
          error={formError}
          onSubmit={handleCreate}
        />
      </section>

      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as TaskStatus | 'all')
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Urgency
          </label>
          <select
            value={urgencyFilter}
            onChange={(event) =>
              setUrgencyFilter(event.target.value as TaskUrgency | 'all')
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            {urgencyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
          Loading tasks...
        </div>
      ) : listState.error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {listState.error}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
          No tasks match the current filters.
        </div>
      ) : (
        <TaskTree tasks={filteredTasks} />
      )}
    </div>
  );
}
