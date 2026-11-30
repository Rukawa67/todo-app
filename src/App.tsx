import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

interface Todo {
  id: string
  text: string
  done: boolean
}

type Filter = 'all' | 'active' | 'done'

const STORAGE_KEY = 'todos'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
]

const EMPTY_MESSAGES: Record<Filter, { title: string; hint: string }> = {
  all: { title: 'No tasks yet', hint: 'Add your first task above.' },
  active: { title: 'All caught up', hint: 'You have no active tasks.' },
  done: { title: 'Nothing completed yet', hint: 'Finished tasks will show up here.' },
}

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Todo[]) : []
  } catch {
    return []
  }
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m5 10.5 3.5 3.5L15 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [today] = useState(() =>
    new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }),
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      /* storage unavailable */
    }
  }, [todos])

  const add = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setTodos([...todos, { id: crypto.randomUUID(), text: t, done: false }])
    setText('')
  }

  const toggle = (id: string) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))

  const remove = (id: string) => setTodos(todos.filter((t) => t.id !== id))

  const clearDone = () => setTodos(todos.filter((t) => !t.done))

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.done : !t.done,
  )
  const remaining = todos.filter((t) => !t.done).length
  const completed = todos.length - remaining
  const progress = todos.length ? Math.round((completed / todos.length) * 100) : 0
  const counts: Record<Filter, number> = {
    all: todos.length,
    active: remaining,
    done: completed,
  }
  return (
    <div className="min-h-svh bg-linear-to-br from-indigo-50 via-slate-50 to-violet-100 px-4 py-10 font-sans text-slate-700 antialiased sm:py-20 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950 dark:text-slate-300">
      <main className="mx-auto w-full max-w-lg">
        <header className="mb-6">
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{today}</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            To-Do List
          </h1>
        </header>

        <div className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-xl shadow-indigo-900/5 backdrop-blur sm:p-6 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/30">
          <div className="mb-5">
            <div className="mb-2 flex justify-between text-sm">
              <span>
                {completed} of {todos.length} completed
              </span>
              <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                {progress}%
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              role="progressbar"
              aria-label="Tasks completed"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500 transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <form onSubmit={add} className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a new task…"
              aria-label="New task"
              autoFocus
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-500/40 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              Add
            </button>
          </form>

          <div
            className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70"
            role="group"
            aria-label="Filter tasks"
          >
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm dark:hover:text-white dark:aria-pressed:bg-slate-700 dark:aria-pressed:text-white"
              >
                {label}
                <span className="ml-1.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {counts[value]}
                </span>
              </button>
            ))}
          </div>

          {visible.length > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((t) => (
                <li key={t.id} className="group flex items-start gap-2 py-1">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 py-2.5">
                    <span className="relative mt-0.5 flex size-5 shrink-0">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => toggle(t.id)}
                        className="peer size-5 cursor-pointer appearance-none rounded-md border-2 border-slate-300 transition checked:border-indigo-600 checked:bg-indigo-600 hover:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-500/30 focus-visible:outline-none dark:border-slate-600"
                      />
                      <CheckIcon className="pointer-events-none absolute inset-0 size-5 text-white opacity-0 peer-checked:opacity-100" />
                    </span>
                    <span
                      className={`min-w-0 leading-6 wrap-anywhere transition ${
                        t.done
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {t.text}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => remove(t.id)}
                    aria-label={`Delete "${t.text}"`}
                    className="mt-1 rounded-lg p-2 text-slate-400 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none pointer-fine:opacity-0 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <TrashIcon className="size-4.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-400">
                <CheckIcon className="size-6" />
              </span>
              <p className="font-semibold text-slate-900 dark:text-white">
                {EMPTY_MESSAGES[filter].title}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {EMPTY_MESSAGES[filter].hint}
              </p>
            </div>
          )}

          <footer className="mt-3 flex items-center justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
            <span>
              {remaining} item{remaining === 1 ? '' : 's'} left
            </span>
            <button
              type="button"
              onClick={clearDone}
              disabled={completed === 0}
              className="rounded-lg px-2 py-1 font-medium text-slate-500 transition hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40 dark:text-slate-400 dark:hover:text-rose-400"
            >
              Clear completed
            </button>
          </footer>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Your tasks are saved in this browser.
        </p>
      </main>
    </div>
  )
}

export default App
