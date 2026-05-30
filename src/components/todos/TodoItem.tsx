import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, Edit2, Calendar, Flag, Check } from 'lucide-react'
import type { Todo, Priority } from '../../types'
import { useTodosStore } from '../../store/todosStore'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)

interface TodoItemProps {
  todo: Todo
  onEdit: (todo: Todo) => void
}

const priorityConfig: Record<Priority, { color: string; bg: string; label: string }> = {
  high: { color: 'text-ember', bg: 'bg-ember/10', label: 'High' },
  medium: { color: 'text-amber', bg: 'bg-amber/10', label: 'Medium' },
  low: { color: 'text-jade', bg: 'bg-jade/10', label: 'Low' },
}

export default function TodoItem({ todo, onEdit }: TodoItemProps) {
  const { toggleComplete, deleteTodo } = useTodosStore()
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    await deleteTodo(todo.id)
  }

  const p = priorityConfig[todo.priority]
  const isOverdue = todo.due_date && !todo.completed && dayjs(todo.due_date).isBefore(dayjs(), 'day')

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: deleting ? 0 : 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className={`group glass glass-hover rounded-xl p-4 transition-all ${
        todo.completed ? 'opacity-50' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => toggleComplete(todo.id)}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
            todo.completed
              ? 'bg-accent border-accent'
              : 'border-text-ghost hover:border-accent'
          }`}
        >
          {todo.completed && <Check size={12} className="text-white" strokeWidth={3} />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-snug ${
            todo.completed ? 'line-through text-text-muted' : 'text-text-primary'
          }`}>
            {todo.title}
          </p>

          {todo.description && (
            <p className="text-xs text-text-muted mt-1 line-clamp-2">{todo.description}</p>
          )}

          <div className="flex items-center flex-wrap gap-2 mt-2">
            {/* Priority */}
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md font-medium ${p.bg} ${p.color}`}>
              <Flag size={10} />
              {p.label}
            </span>

            {/* Category */}
            {todo.category && (
              <span className="text-xs px-2 py-0.5 rounded-md bg-white/[0.04] text-text-muted">
                {todo.category}
              </span>
            )}

            {/* Due date */}
            {todo.due_date && (
              <span className={`inline-flex items-center gap-1 text-xs ${
                isOverdue ? 'text-ember' : 'text-text-muted'
              }`}>
                <Calendar size={10} />
                {isOverdue ? 'Overdue · ' : ''}{dayjs(todo.due_date).format('MMM D')}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(todo)}
            className="p-1.5 rounded-lg text-text-ghost hover:text-text-secondary hover:bg-white/[0.05] transition-all"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg text-text-ghost hover:text-ember hover:bg-ember/10 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
