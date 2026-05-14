import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { TaskForm, type TaskFormValues } from '../components/TaskForm';
import { TaskTree } from '../components/TaskTree';
import { tasksApi } from '../services/tasksApi';
import type { TaskTreeNode } from '../types/tasks';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [taskState, setTaskState] = useState<{
    requestedId: string | null;
    task: TaskTreeNode | null;
    error: string | null;
  }>({
    requestedId: null,
    task: null,
    error: null,
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [subtaskError, setSubtaskError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [subtaskSubmitting, setSubtaskSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [subtaskFormKey, setSubtaskFormKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchTask = async () => {
      if (!id) {
        if (active) {
          setTaskState({
            requestedId: null,
            task: null,
            error: 'Missing task id',
          });
        }
        return;
      }

      try {
        const taskResponse = await tasksApi.getTask(id);
        if (active) {
          setTaskState({
            requestedId: id,
            task: taskResponse,
            error: null,
          });
        }
      } catch (err) {
        if (active) {
          setTaskState({
            requestedId: id,
            task: null,
            error: err instanceof Error ? err.message : 'Unable to load task',
          });
        }
      }
    };

    void fetchTask();

    return () => {
      active = false;
    };
  }, [id]);

  const handleEdit = async (values: TaskFormValues) => {
    if (!id) {
      return;
    }

    setEditSubmitting(true);
    setEditError(null);

    try {
      await tasksApi.updateTask(id, {
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        urgency: values.urgency,
        estimate: values.estimate.trim() === '' ? null : Number(values.estimate),
      });
      const taskResponse = await tasksApi.getTask(id);
      setTaskState({ requestedId: id, task: taskResponse, error: null });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to update task');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleCreateSubtask = async (values: TaskFormValues) => {
    if (!id) {
      return;
    }

    setSubtaskSubmitting(true);
    setSubtaskError(null);

    try {
      await tasksApi.createTask({
        title: values.title.trim(),
        description: values.description.trim(),
        status: values.status,
        urgency: values.urgency,
        estimate: values.estimate.trim() === '' ? null : Number(values.estimate),
        parentId: id,
      });
      const taskResponse = await tasksApi.getTask(id);
      setTaskState({ requestedId: id, task: taskResponse, error: null });
      setSubtaskFormKey((prev) => prev + 1);
    } catch (err) {
      setSubtaskError(
        err instanceof Error ? err.message : 'Unable to create subtask',
      );
    } finally {
      setSubtaskSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) {
      return;
    }

    const confirmed = window.confirm('Delete this task and all subtasks?');
    if (!confirmed) {
      return;
    }

    setDeleteSubmitting(true);
    setDeleteError(null);

    try {
      await tasksApi.deleteTask(id);
      navigate('/');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete task');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const isLoading =
    Boolean(id) && taskState.requestedId !== id && taskState.error === null;

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
        Loading task details...
      </div>
    );
  }

  if (taskState.error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {taskState.error}
      </div>
    );
  }

  if (!taskState.task) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-600">
        Task not found.
      </div>
    );
  }

  const task = taskState.task;
  const estimateLabel =
    task.estimate === null || task.estimate === undefined
      ? 'Not estimated'
      : `${task.estimate} pts`;

  return (
    <div className="space-y-6 fade-rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
            Task detail
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">{task.title}</h1>
        </div>
        <Link
          to="/"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Back to list
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Description
          </p>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteSubmitting}
            className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {deleteSubmitting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>

        {deleteError ? (
          <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {deleteError}
          </p>
        ) : null}

        <p className="mt-3 text-base text-slate-700">{task.description}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Status
            </p>
            <p className="text-sm font-semibold text-slate-800">{task.status}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Urgency
            </p>
            <p className="text-sm font-semibold text-slate-800">{task.urgency}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Estimate
            </p>
            <p className="text-sm font-semibold text-slate-800">{estimateLabel}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Edit task
          </p>
          <h2 className="text-xl font-semibold text-slate-900">Update details</h2>
        </div>
        <TaskForm
          key={`${task.id}-${task.updatedAt}`}
          initialValues={task}
          submitLabel="Save changes"
          busy={editSubmitting}
          error={editError}
          onSubmit={handleEdit}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Create subtask
          </p>
          <h2 className="text-xl font-semibold text-slate-900">
            Add a nested task
          </h2>
        </div>
        <TaskForm
          key={`subtask-${subtaskFormKey}`}
          submitLabel="Create subtask"
          busy={subtaskSubmitting}
          error={subtaskError}
          onSubmit={handleCreateSubtask}
        />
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
