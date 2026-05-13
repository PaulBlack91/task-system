import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { TaskTree } from '../components/TaskTree';
import { tasksApi } from '../services/tasksApi';
import type { TaskTreeNode } from '../types/tasks';

export function TaskDetailPage() {
  const { id } = useParams();
  const [task, setTask] = useState<TaskTreeNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Missing task id');
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const taskResponse = await tasksApi.getTask(id);
        if (active) {
          setTask(taskResponse);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load task');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
        Loading task details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!task) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
        Task not found.
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
            Task detail
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            {task.title}
          </h1>
        </div>
        <Link
          to="/"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
        >
          Back to list
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
          Description
        </p>
        <p className="mt-2 text-base text-slate-700">{task.description}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Status
            </p>
            <p className="text-sm font-semibold text-slate-800">{task.status}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Urgency
            </p>
            <p className="text-sm font-semibold text-slate-800">{task.urgency}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Estimate
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {task.estimate ?? 0} pts
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Nested subtasks</h2>
        {task.children.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
            No subtasks yet.
          </div>
        ) : (
          <TaskTree tasks={task.children} />
        )}
      </section>
    </div>
  );
}
