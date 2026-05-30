import { create } from 'zustand'
import type { Todo, TodoFilter } from '../types'
import { supabase } from '../lib/supabase'
import dayjs from 'dayjs'

interface TodosState {
  todos: Todo[]
  filter: TodoFilter
  search: string
  categoryFilter: string
  loading: boolean
  setTodos: (todos: Todo[]) => void
  setFilter: (filter: TodoFilter) => void
  setSearch: (search: string) => void
  setCategoryFilter: (cat: string) => void
  addTodo: (todo: Omit<Todo, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateTodo: (id: string, updates: Partial<Todo>) => Promise<void>
  deleteTodo: (id: string) => Promise<void>
  toggleComplete: (id: string) => Promise<void>
  fetchTodos: () => Promise<void>
  getFilteredTodos: () => Todo[]
  getCategories: () => string[]
}

export const useTodosStore = create<TodosState>((set, get) => ({
  todos: [],
  filter: 'all',
  search: '',
  categoryFilter: 'all',
  loading: false,

  setTodos: (todos) => set({ todos }),
  setFilter: (filter) => set({ filter }),
  setSearch: (search) => set({ search }),
  setCategoryFilter: (cat) => set({ categoryFilter: cat }),

  fetchTodos: async () => {
    set({ loading: true })
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) set({ todos: data as Todo[] })
    set({ loading: false })
  },

  addTodo: async (todo) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data, error } = await supabase
      .from('todos')
      .insert({ ...todo, user_id: user.id })
      .select()
      .single()
    if (!error && data) {
      set(state => ({ todos: [data as Todo, ...state.todos] }))
    }
  },

  updateTodo: async (id, updates) => {
    const { data, error } = await supabase
      .from('todos')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) {
      set(state => ({
        todos: state.todos.map(t => t.id === id ? data as Todo : t)
      }))
    }
  },

  deleteTodo: async (id) => {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (!error) {
      set(state => ({ todos: state.todos.filter(t => t.id !== id) }))
    }
  },

  toggleComplete: async (id) => {
    const todo = get().todos.find(t => t.id === id)
    if (!todo) return
    await get().updateTodo(id, { completed: !todo.completed })
  },

  getFilteredTodos: () => {
    const { todos, filter, search, categoryFilter } = get()
    const today = dayjs().startOf('day')
    const weekEnd = today.add(7, 'day')

    return todos.filter(todo => {
      if (search && !todo.title.toLowerCase().includes(search.toLowerCase())) return false
      if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false
      switch (filter) {
        case 'active': return !todo.completed
        case 'completed': return todo.completed
        case 'today':
          return todo.due_date ? dayjs(todo.due_date).isSame(today, 'day') : false
        case 'upcoming':
          return todo.due_date
            ? dayjs(todo.due_date).isAfter(today) && dayjs(todo.due_date).isBefore(weekEnd)
            : false
        default: return true
      }
    })
  },

  getCategories: () => {
    const { todos } = get()
    const cats = new Set(todos.map(t => t.category).filter(Boolean))
    return Array.from(cats)
  },
}))
