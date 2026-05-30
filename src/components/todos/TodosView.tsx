import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, CheckSquare } from 'lucide-react'
import { useTodosStore } from '../../store/todosStore'
import { useRealtime } from '../../hooks/useRealtime'
import type { Todo, TodoFilter } from '../../types'
import TodoItem from './TodoItem'
import TodoForm from './TodoForm'

const filters: { id: TodoFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Done' },
]

export default function TodosView() {
  useRealtime()
  const {
    filter, setFilter, search, setSearch,
    fetchTodos, getFilteredTodos, getCategories,
    categoryFilter, setCategoryFilter, loading, todos
  } = useTodosStore()

  const [formOpen, setFormOpen] = useState(false)
  const [editTodo, setEditTodo] = useState<Todo | null>(null)

  useEffect(() => { fetchTodos() }, [])

  const filtered = getFilteredTodos()
  const categories = getCategories()
  const completedCount = todos.filter(t => t.completed).length

  const handleEdit = (todo: Todo) => {
    setEditTodo(todo)
    setFormOpen(true)
  }

  const handleCloseForm = () => {
    setFormOpen(false)
    setEditTodo(null)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-text-primary">Tasks</h1>
            <p className="text-xs text-text-muted mt-0.5">
              {todos.length - completedCount} active · {completedCount} completed
            </p>
          </div>
          <button
            onClick={() => { setEditTodo(null); setFormOpen(true) }}
            className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all accent-glow"
          >
            <Plus size={15} />
            New task
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-surface-2 border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-text-primary text-sm placeholder:text-text-ghost focus:border-accent/40 outline-none input-ring transition-all"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 p-1 bg-surface-2 rounded-xl">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f.id
                  ? 'bg-accent/15 text-accent'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Category filter */}
        {categories.length > 0 && (
          <div className="flex gap-1.5 mt-3 flex-wrap">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`text-xs px-3 py-1 rounded-full border transition-all ${
                categoryFilter === 'all'
                  ? 'border-accent/40 text-accent bg-accent/10'
                  : 'border-white/[0.06] text-text-muted hover:border-white/10'
              }`}
            >
              All categories
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  categoryFilter === cat
                    ? 'border-accent/40 text-accent bg-accent/10'
                    : 'border-white/[0.06] text-text-muted hover:border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Todo list */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {loading && todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <p className="text-text-muted text-sm">Loading tasks...</p>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState filter={filter} search={search} onCreate={() => setFormOpen(true)} />
        ) : (
          <motion.div layout className="space-y-2">
            <AnimatePresence mode="popLayout">
              {filtered.map(todo => (
                <TodoItem key={todo.id} todo={todo} onEdit={handleEdit} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <TodoForm open={formOpen} onClose={handleCloseForm} editTodo={editTodo} />
    </div>
  )
}

function EmptyState({ filter, search, onCreate }: { filter: TodoFilter; search: string; onCreate: () => void }) {
  if (search) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Search size={36} className="text-text-ghost mb-3" />
        <p className="text-text-secondary text-sm">No tasks match "{search}"</p>
      </div>
    )
  }

  const messages: Partial<Record<TodoFilter, { title: string; sub: string }>> = {
    all: { title: 'No tasks yet', sub: 'Create your first task to get started' },
    active: { title: 'All done!', sub: 'You have no active tasks' },
    completed: { title: 'Nothing completed yet', sub: 'Complete some tasks to see them here' },
    today: { title: 'Nothing due today', sub: 'Enjoy your day or add a task' },
    upcoming: { title: 'Nothing upcoming', sub: 'Schedule tasks with due dates to see them here' },
  }
  const msg = messages[filter] ?? messages.all!

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
        <CheckSquare size={24} className="text-accent" />
      </div>
      <p className="text-text-primary text-sm font-medium">{msg.title}</p>
      <p className="text-text-muted text-xs mt-1 mb-4">{msg.sub}</p>
      {filter === 'all' && (
        <button
          onClick={onCreate}
          className="text-sm text-accent hover:text-accent-hover transition-colors flex items-center gap-1.5"
        >
          <Plus size={14} /> Create task
        </button>
      )}
    </div>
  )
}
