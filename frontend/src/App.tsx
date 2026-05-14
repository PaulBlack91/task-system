import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'

import { TaskDetailPage } from './pages/TaskDetailPage'
import { TaskListPage } from './pages/TaskListPage'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--app-bg)] text-slate-900">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link
              to="/"
              className="text-xl font-semibold tracking-tight text-slate-900 transition hover:text-amber-700"
            >
              Task System
            </Link>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Team workload overview
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6">
          <Routes>
            <Route path="/" element={<TaskListPage />} />
            <Route path="/tasks/:id" element={<TaskDetailPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
