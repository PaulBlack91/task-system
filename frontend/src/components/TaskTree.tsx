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
    critical: 'bg-rose-100 text-rose-900',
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
    critical: 'Critical',
};

export function TaskTree({ tasks, level = 0 }: TaskTreeProps) {
    if (tasks.length === 0) {
        return null;
    }

    return (
        <ul className={level === 0 ? 'space-y-4' : 'mt-3 space-y-3 border-l border-slate-200 pl-4'}>
            {tasks.map((task) => (
                <li key={task.id}>
                    <div className="rounded-xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                                <Link
                                    to={`/tasks/${task.id}`}
                                    className="text-lg font-semibold text-slate-900 hover:text-[var(--accent)]"
                                >
                                    {task.title}
                                </Link>
                                <p className="text-sm text-slate-600">{task.description}</p>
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
                        <div className="mt-3 text-sm text-slate-600">
                            Estimate: {task.estimate ?? 0} pts
                        </div>
                    </div>

                    {task.children.length > 0 ? (
                        <TaskTree tasks={task.children} level={level + 1} />
                    ) : null}
                </li>
            ))}
        </ul>
    );
}
