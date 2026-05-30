import { create } from 'zustand'
import type { Note } from '../types'
import { supabase } from '../lib/supabase'

interface NotesState {
  notes: Note[]
  activeNoteId: string | null
  search: string
  tagFilter: string
  loading: boolean
  setNotes: (notes: Note[]) => void
  setActiveNoteId: (id: string | null) => void
  setSearch: (search: string) => void
  setTagFilter: (tag: string) => void
  fetchNotes: () => Promise<void>
  createNote: () => Promise<string | null>
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  togglePin: (id: string) => Promise<void>
  getFilteredNotes: () => Note[]
  getAllTags: () => string[]
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  activeNoteId: null,
  search: '',
  tagFilter: '',
  loading: false,

  setNotes: (notes) => set({ notes }),
  setActiveNoteId: (id) => set({ activeNoteId: id }),
  setSearch: (search) => set({ search }),
  setTagFilter: (tag) => set({ tagFilter: tag }),

  fetchNotes: async () => {
    set({ loading: true })
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('pinned', { ascending: false })
      .order('updated_at', { ascending: false })
    if (!error && data) set({ notes: data as Note[] })
    set({ loading: false })
  },

  createNote: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: user.id,
        title: 'Untitled Note',
        content: '',
        tags: [],
        pinned: false,
      })
      .select()
      .single()
    if (!error && data) {
      const note = data as Note
      set(state => ({ notes: [note, ...state.notes], activeNoteId: note.id }))
      return note.id
    }
    return null
  },

  updateNote: async (id, updates) => {
    const { data, error } = await supabase
      .from('notes')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) {
      set(state => ({
        notes: state.notes.map(n => n.id === id ? data as Note : n)
      }))
    }
  },

  deleteNote: async (id) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (!error) {
      set(state => ({
        notes: state.notes.filter(n => n.id !== id),
        activeNoteId: state.activeNoteId === id ? null : state.activeNoteId,
      }))
    }
  },

  togglePin: async (id) => {
    const note = get().notes.find(n => n.id === id)
    if (!note) return
    await get().updateNote(id, { pinned: !note.pinned })
  },

  getFilteredNotes: () => {
    const { notes, search, tagFilter } = get()
    return notes.filter(note => {
      const matchSearch = !search ||
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase())
      const matchTag = !tagFilter || note.tags.includes(tagFilter)
      return matchSearch && matchTag
    })
  },

  getAllTags: () => {
    const { notes } = get()
    const tags = new Set(notes.flatMap(n => n.tags))
    return Array.from(tags)
  },
}))
