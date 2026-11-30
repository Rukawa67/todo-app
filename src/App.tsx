import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { locale, t } from './i18n.ts'
import type { Filter } from './i18n.ts'

interface Todo {
  id: string
  text: string
  done: boolean
}

const STORAGE_KEY = 'todos'

const FILTERS: Filter[] = ['all', 'active', 'done']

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
    new Date().toLocaleDateString(locale, {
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
    const value = text.trim()
    if (!value) return
    setTodos([...todos, { id: crypto.randomUUID(), text: value, done: false }])
    setText('')
  }

  const toggle = (id: string) =>
    setTodos(
      todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    )

  const remove = (id: string) => setTodos(todos.filter((todo) => todo.id !== id))

  const clearDone = () => setTodos(todos.filter((todo) => !todo.done))

  const visible = todos.filter((todo) =>
    filter === 'all' ? true : filter === 'done' ? todo.done : !todo.done,
  )
  const remaining = todos.filter((todo) => !todo.done).length
  const completed = todos.length - remaining
  const progress = todos.length ? Math.round((completed / todos.length) * 100) : 0
  const counts: Record<Filter, number> = {
    all: todos.length,
    active: remaining,
    done: completed,
  }
  return (
    <div className="min-h-svh bg-desk px-4 py-10 font-sans text-ink antialiased sm:py-20">
      <main className="mx-auto w-full max-w-lg">
        <div className="overflow-hidden rounded-2xl bg-paper shadow-xl ring-1 shadow-black/10 ring-black/5">
          <header className="bg-pad px-5 pt-3 pb-4 text-pad-ink sm:px-6">
            {/* Binder holes */}
            <div className="mb-3 flex justify-between" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="size-2.5 rounded-full bg-desk ring-1 ring-pad-ink/30" />
              ))}
            </div>
            <p className="text-sm font-semibold first-letter:uppercase">{today}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.title}
            </h1>
          </header>

          <div className="p-5 sm:p-6">
            <div className="mb-5">
              <div className="mb-2 flex justify-between text-sm">
                <span>{t.completed(completed, todos.length)}</span>
                <span className="font-semibold tabular-nums">
                  {progress}%
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-ink/10"
                role="progressbar"
                aria-label={t.progressLabel}
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <form onSubmit={add} className="flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t.newTaskPlaceholder}
                aria-label={t.newTaskLabel}
                autoFocus
                className="min-w-0 flex-1 rounded-lg border border-line bg-field px-3 py-3 transition outline-none placeholder:text-sm placeholder:text-pencil/80 focus:border-accent focus:ring-4 focus:ring-accent/20 sm:px-4 sm:placeholder:text-base"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="rounded-lg bg-accent px-3 py-3 font-semibold text-on-accent shadow-sm transition hover:bg-accent-hover focus-visible:ring-4 focus-visible:ring-accent/40 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50 sm:px-5"
              >
                {t.add}
              </button>
            </form>

            <div
              className="mt-5 grid grid-cols-[repeat(3,auto)] gap-1 rounded-lg bg-ink/5 p-1 sm:grid-cols-3"
              role="group"
              aria-label={t.filterLabel}
            >
              {FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className="rounded-md px-1 py-1.5 text-sm font-medium transition hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:px-3 aria-pressed:bg-pad aria-pressed:text-pad-ink aria-pressed:shadow-sm"
                >
                  {t.filters[value]}
                  <span className="ml-1 text-xs tabular-nums opacity-80 sm:ml-1.5">
                    {counts[value]}
                  </span>
                </button>
              ))}
            </div>

            {visible.length > 0 ? (
              <ul className="relative mt-4 border-t border-rule before:pointer-events-none before:absolute before:inset-y-0 before:left-7.5 before:w-1 before:border-x before:border-margin">
                {visible.map((todo) => (
                  <li key={todo.id} className="group flex items-start gap-2 border-b border-rule py-1">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-6 py-2.5">
                      <span className="relative mt-0.5 flex size-5 shrink-0">
                        <input
                          type="checkbox"
                          checked={todo.done}
                          onChange={() => toggle(todo.id)}
                          className="peer size-5 cursor-pointer appearance-none rounded border-2 border-pencil/70 bg-field transition checked:border-accent checked:bg-accent hover:border-accent focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none"
                        />
                        <CheckIcon className="pointer-events-none absolute inset-0 size-5 text-on-accent opacity-0 peer-checked:opacity-100" />
                      </span>
                      <span
                        className={`min-w-0 leading-6 wrap-anywhere transition ${
                          todo.done
                            ? 'text-pencil line-through decoration-accent decoration-2'
                            : 'text-ink'
                        }`}
                      >
                        {todo.text}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => remove(todo.id)}
                      aria-label={t.deleteTask(todo.text)}
                      className="mt-1 rounded-lg p-2 text-pencil transition group-hover:opacity-100 hover:bg-danger/10 hover:text-danger focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none pointer-fine:opacity-0"
                    >
                      <TrashIcon className="size-4.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <CheckIcon className="size-6" />
                </span>
                <p className="font-semibold">
                  {t.empty[filter].title}
                </p>
                <p className="mt-1 text-sm text-pencil">
                  {t.empty[filter].hint}
                </p>
              </div>
            )}

            <footer className="mt-4 flex items-center justify-between text-sm text-pencil">
              <span>{t.itemsLeft(remaining)}</span>
              <button
                type="button"
                onClick={clearDone}
                disabled={completed === 0}
                className="rounded-lg px-2 py-1 text-right font-medium transition hover:text-danger focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
              >
                {t.clearCompleted}
              </button>
            </footer>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-pencil">
          {t.savedNote}
        </p>
      </main>
    </div>
  )
}

export default App
