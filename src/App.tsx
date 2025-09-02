import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Todo = {
  id: string
  title: string
  completed: boolean
  createdAt: number
}

const STORAGE_KEY = 'todo-app:v1'

function useLocalStorageTodos() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as Todo[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // ignore
    }
  }, [todos])

  return { todos, setTodos }
}

function App() {
  const { todos, setTodos } = useLocalStorageTodos()
  const [input, setInput] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  const visibleTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(t => !t.completed)
      case 'completed':
        return todos.filter(t => t.completed)
      default:
        return todos
    }
  }, [todos, filter])

  function addTodo() {
    const title = input.trim()
    if (!title) return
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: Date.now(),
    }
    setTodos([newTodo, ...todos])
    setInput('')
  }

  function toggleTodo(id: string) {
    setTodos(todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function deleteTodo(id: string) {
    setTodos(todos.filter(t => t.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setEditingTitle('')
    }
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id)
    setEditingTitle(todo.title)
  }

  function commitEdit() {
    const title = editingTitle.trim()
    if (editingId == null) return
    if (!title) {
      deleteTodo(editingId)
      return
    }
    setTodos(todos.map(t => (t.id === editingId ? { ...t, title } : t)))
    setEditingId(null)
    setEditingTitle('')
  }

  function clearCompleted() {
    setTodos(todos.filter(t => !t.completed))
  }

  const remaining = todos.filter(t => !t.completed).length

  return (
    <div className="app">
      <header className="header">
        <h1>To‑Do</h1>
        <div className="add">
          <input
            aria-label="New todo"
            placeholder="What needs to be done?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') addTodo()
            }}
            autoFocus
          />
          <button className="primary" onClick={addTodo} disabled={!input.trim()}>
            Add
          </button>
        </div>
      </header>

      <div className="controls">
        <div className="filters">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'active' ? 'active' : ''}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            className={filter === 'completed' ? 'active' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
        <div className="summary">
          {remaining} remaining
        </div>
      </div>

      <ul className="list">
        {visibleTodos.map(todo => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <label className="item">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
              />
              {editingId === todo.id ? (
                <input
                  className="edit"
                  value={editingTitle}
                  onChange={e => setEditingTitle(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={e => {
                    if (e.key === 'Enter') commitEdit()
                    if (e.key === 'Escape') {
                      setEditingId(null)
                      setEditingTitle('')
                    }
                  }}
                  autoFocus
                />
              ) : (
                <span className="title" onDoubleClick={() => startEditing(todo)}>
                  {todo.title}
                </span>
              )}
            </label>
            <button className="danger" onClick={() => deleteTodo(todo.id)} aria-label="Delete">
              ×
            </button>
          </li>
        ))}
      </ul>

      <footer className="footer">
        <button onClick={clearCompleted} disabled={todos.every(t => !t.completed)}>
          Clear completed
        </button>
      </footer>
    </div>
  )
}

export default App
