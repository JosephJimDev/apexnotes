import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Flag, Tag } from 'lucide-react'
import type { Todo, Priority } from '../../types'
import { useTodosStore } from '../../store/todosStore'
import dayjs from 'dayjs'

interface TodoFormProps {
  open: boolean
  onClose: () => void
  editTodo?: Todo | null
}

const priorities: Priority[] = ['low', 'medium', 'high']
const defaultCategories = ['General', 'Work', 'Personal', 'Health', 'Finance', 'Learning']

export default function TodoForm({ open, onClose, editTodo }: TodoFormProps) {
  const { addTodo, updateTodo, getCategories } = useTodosStore()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState('General')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [customCategory, setCustomCategory] = useState(false)

  const existingCategories = [...new Set([...defaultCategories, ...getCategories()])]

  useEffect(() => {
    if (editTodo) {
      setTitle(editTodo.title)
      setDescription(editTodo.description || '')
      setPriority(editTodo.priority)
      setCategory(editTodo.category)
      setDueDate(editTodo.due_date ? dayjs(editTodo.due_date).format('YYYY-MM-DD') : '')
    } else {
      setTitle('')
      setDescription('')
      setPriority('medium')
      setCategory('General')
      setDueDate('')
    }
  }, [editTodo, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category,
      due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
      completed: editTodo?.completed ?? false,
    }
    if (editTodo) {
      await updateTodo(editTodo.id, payload)
    } else {
      await addTodo(payload)
    }
    setLoading(false)
    onClose()
  }

  const priorityColors: Record<Priority, string> = {
    low: 'text-jade border-jade/30 bg-jade/10',
    medium: 'text-amber border-amber/30 bg-amber/10',
    high: 'text-ember border-ember/30 bg-ember/10',
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4"
          >
            <div className="glass rounded-2xl p-6 shadow-elevated">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold text-text-primary">
                  {editTodo ? 'Edit task' : 'New task'}
                </h2>
                <button onClick={onClose} className="text-text-ghost hover:text-text-secondary transition-colors">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <input
                  autoFocus
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Task title..."
                  className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-4 py-3 text-text-primary text-sm placeholder:text-text-ghost focus:border-accent/50 transition-all outline-none input-ring"
                />

                {/* Description */}
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Description (optional)..."
                  rows={2}
                  className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-4 py-3 text-text-primary text-sm placeholder:text-text-ghost focus:border-accent/50 transition-all outline-none input-ring resize-none"
                />

                {/* Priority */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs text-text-muted mb-2">
                    <Flag size={11} /> Priority
                  </label>
                  <div className="flex gap-2">
                    {priorities.map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all capitalize ${
                          priority === p ? priorityColors[p] : 'border-white/[0.06] text-text-muted hover:border-white/10'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category & Due Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs text-text-muted mb-2">
                      <Tag size={11} /> Category
                    </label>
                    {customCategory ? (
                      <input
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        placeholder="Custom category"
                        className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-3 py-2.5 text-text-primary text-xs focus:border-accent/50 outline-none input-ring transition-all"
                        onBlur={() => !category && setCustomCategory(false)}
                      />
                    ) : (
                      <select
                        value={category}
                        onChange={e => {
                          if (e.target.value === '__custom__') {
                            setCustomCategory(true)
                            setCategory('')
                          } else {
                            setCategory(e.target.value)
                          }
                        }}
                        className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-3 py-2.5 text-text-primary text-xs focus:border-accent/50 outline-none input-ring transition-all"
                      >
                        {existingCategories.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                        <option value="__custom__">+ Custom...</option>
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs text-text-muted mb-2">
                      <Calendar size={11} /> Due date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                      min={dayjs().format('YYYY-MM-DD')}
                      className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-3 py-2.5 text-text-primary text-xs focus:border-accent/50 outline-none input-ring transition-all"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl border border-white/[0.08] text-text-secondary hover:text-text-primary text-sm transition-all hover:bg-white/[0.03]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!title.trim() || loading}
                    className="flex-1 py-2.5 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-sm font-medium transition-all accent-glow"
                  >
                    {loading ? 'Saving...' : editTodo ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
