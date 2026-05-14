import { useMemo, useState } from 'react';

import type { Task, TaskStatus, TaskUrgency } from '../types/tasks';

export type TaskFormValues = {
  title: string;
  description: string;
  status: TaskStatus;
  urgency: TaskUrgency;
  estimate: string;
};

type TaskFormProps = {
  initialValues?: Partial<Task>;
  submitLabel: string;
  busy?: boolean;
  error?: string | null;
  onSubmit: (values: TaskFormValues) => Promise<void> | void;
  onCancel?: () => void;
};

const statusOptions: Array<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

const urgencyOptions: Array<{ value: TaskUrgency; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'very_high', label: 'Very high' },
  { value: 'critical', label: 'Critical' },
];

const buildDefaults = (initialValues?: Partial<Task>): TaskFormValues => ({
  title: initialValues?.title ?? '',
  description: initialValues?.description ?? '',
  status: initialValues?.status ?? 'todo',
  urgency: initialValues?.urgency ?? 'medium',
  estimate:
    initialValues?.estimate === null || initialValues?.estimate === undefined
      ? ''
      : String(initialValues.estimate),
});

export function TaskForm({
  initialValues,
  submitLabel,
  busy = false,
  error,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(() =>
    buildDefaults(initialValues),
  );

  const [touched, setTouched] = useState(false);

  const isValid = useMemo(() => {
    if (!values.title.trim() || !values.description.trim()) {
      return false;
    }

    if (values.estimate.trim() === '') {
      return true;
    }

    const parsed = Number(values.estimate);
    return !Number.isNaN(parsed) && parsed >= 1 && parsed <= 10;
  }, [values]);

  const handleChange = <K extends keyof TaskFormValues>(
    key: K,
    value: TaskFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);

    if (!isValid || busy) {
      return;
    }

    await onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Title
          </span>
          <input
            value={values.title}
            onChange={(event) => handleChange('title', event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
            placeholder="Task title"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Status
          </span>
          <select
            value={values.status}
            onChange={(event) =>
              handleChange('status', event.target.value as TaskStatus)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm text-slate-700">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Description
        </span>
        <textarea
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          className="min-h-[90px] rounded-lg border border-slate-200 bg-white px-3 py-2"
          placeholder="Short task description"
        />
      </label>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Urgency
          </span>
          <select
            value={values.urgency}
            onChange={(event) =>
              handleChange('urgency', event.target.value as TaskUrgency)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
          >
            {urgencyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-700">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Estimate (pts)
          </span>
          <input
            type="number"
            min={1}
            max={10}
            step={1}
            value={values.estimate}
            onChange={(event) => handleChange('estimate', event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
            inputMode="decimal"
            placeholder="Optional (1-10)"
          />
        </label>
      </div>

      {touched && !isValid ? (
        <p className="text-sm text-rose-700">
          Title and description are required. If estimate is provided, it must
          be between 1 and 10.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!isValid || busy}
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy ? 'Saving...' : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
