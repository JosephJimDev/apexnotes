export type Priority = 'low' | 'medium' | 'high'

export interface Todo {
  id: string
  user_id: string
  title: string
  description?: string
  completed: boolean
  priority: Priority
  category: string
  due_date?: string
  created_at: string
  updated_at: string
}

export interface Note {
  id: string
  user_id: string
  title: string
  content: string
  tags: string[]
  pinned: boolean
  created_at: string
  updated_at: string
}

export type TodoFilter = 'all' | 'active' | 'completed' | 'today' | 'upcoming'
export type AppView = 'todos' | 'notes' | 'settings'
