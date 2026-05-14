import { Link } from 'react-router-dom';

import type { TaskStatus, TaskTreeNode, TaskUrgency } from '../types/tasks';

type TaskTreeProps = {
  tasks: TaskTreeNode[];
  level?: number;
};

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-amber-100 text-amber-900',
  in_progress: 'bg-blue-100 text-blue-900',
  done: 'bg-emerald-100 text-emerald-900',
};

const urgencyStyles: Record<TaskUrgency, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-sky-100 text-sky-800',
  high: 'bg-orange-100 text-orange-900',
  very_high: 'bg-amber-200 text-amber-900',
  critical: 'bg-rose-100 text-rose-900',
};

const accentStyles: Record<TaskStatus, string> = {
  todo: 'border-l-4 border-l-amber-300',
  in_progress: 'border-l-4 border-l-blue-300',
  done: 'border-l-4 border-l-emerald-300',
};

const statusLabels: Record<TaskStatus, string> = {
  todo: 'Todo',
  in_progress: 'In progress',
  done: 'Done',
};

const urgencyLabels: Record<TaskUrgency, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  very_high: 'Very high',
  critical: 'Critical',
};

const calculateTaskEffort = (task: TaskTreeNode): number => {
  const ownEstimate = task.estimate ?? 0;
  const childrenEstimate = task.children.reduce(
    (total, child) => total + calculateTaskEffort(child),
    0,
  );

  return ownEstimate + childrenEstimate;
};

export function TaskTree({ tasks, level = 0 }: TaskTreeProps) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <ul
      className={
        level === 0
          ? 'space-y-4'
          : 'mt-3 space-y-3 border-l border-slate-200/80 pl-4'
      }
    >
      {tasks.map((task) => {
        const effort = calculateTaskEffort(task);
        const ownEffort = task.estimate ?? 0;

        return (
          <li key={task.id}>
            <Link
              to={`/tasks/${task.id}`}
              className={`block rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow ${accentStyles[task.status]}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-lg font-semibold text-slate-900">
                    {task.title}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {task.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide">
                  <span
                    className={`rounded-full px-2.5 py-1 ${statusStyles[task.status]}`}
                  >
                    {statusLabels[task.status]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 ${urgencyStyles[task.urgency]}`}
                  >
                    {urgencyLabels[task.urgency]}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                  Own estimate: {ownEffort} pts
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                  Effort with subtasks: {effort} pts
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                  Subtasks: {task.children.length}
                </span>
              </div>
            </Link>

            {task.children.length > 0 ? (
              <TaskTree tasks={task.children} level={level + 1} />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
