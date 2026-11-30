import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

interface Todo {
  id: string
  text: string
  done: boolean
}

type Filter = 'all' | 'active' | 'done'

const STORAGE_KEY = 'todos'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Todo[]) : []
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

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

  return (
    <main className="app">
      <h1>To-Do List</h1>
      <form onSubmit={add} className="add">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs to be done?"
          autoFocus
        />
        <button type="submit">Add</button>
      </form>

      <div className="filters">
        {(['all', 'active', 'done'] as Filter[]).map((f) => (
          <button
            key={f}
            className={filter === f ? 'active' : ''}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul>
        {visible.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
              />
              <span>{t.text}</span>
            </label>
            <button className="del" onClick={() => remove(t.id)} aria-label="Delete">
              ✕
            </button>
          </li>
        ))}
        {visible.length === 0 && <li className="empty">Nothing here.</li>}
      </ul>

      <footer>
        <span>{remaining} item{remaining === 1 ? '' : 's'} left</span>
        <button onClick={clearDone} disabled={remaining === todos.length}>
          Clear completed
        </button>
      </footer>
    </main>
  )
}

export default App
