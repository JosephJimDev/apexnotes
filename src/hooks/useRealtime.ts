import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useTodosStore } from '../store/todosStore'
import { useNotesStore } from '../store/notesStore'
import type { Todo, Note } from '../types'

export function useRealtime() {
  const { setTodos } = useTodosStore()
  const { setNotes } = useNotesStore()

  useEffect(() => {
    const todosChannel = supabase
      .channel('todos-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'todos' }, (payload) => {
        const newTodo = payload.new as Todo
        setTodos([newTodo, ...useTodosStore.getState().todos.filter(t => t.id !== newTodo.id)])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'todos' }, (payload) => {
        const updated = payload.new as Todo
        setTodos(useTodosStore.getState().todos.map(t => t.id === updated.id ? updated : t))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'todos' }, (payload) => {
        setTodos(useTodosStore.getState().todos.filter(t => t.id !== payload.old.id))
      })
      .subscribe()

    const notesChannel = supabase
      .channel('notes-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notes' }, (payload) => {
        const newNote = payload.new as Note
        setNotes([newNote, ...useNotesStore.getState().notes.filter(n => n.id !== newNote.id)])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes' }, (payload) => {
        const updated = payload.new as Note
        setNotes(useNotesStore.getState().notes.map(n => n.id === updated.id ? updated : n))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notes' }, (payload) => {
        setNotes(useNotesStore.getState().notes.filter(n => n.id !== payload.old.id))
      })
      .subscribe()

    return () => {
      supabase.removeChannel(todosChannel)
      supabase.removeChannel(notesChannel)
    }
  }, [])
}
