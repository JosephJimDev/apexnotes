import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, FileText, Hash } from 'lucide-react'
import { useNotesStore } from '../../store/notesStore'
import NoteCard from './NoteCard'
import NoteEditor from './NoteEditor'

export default function NotesView() {
  const {
    fetchNotes, createNote, getFilteredNotes, getAllTags,
    activeNoteId, setActiveNoteId, search, setSearch,
    tagFilter, setTagFilter, notes, loading
  } = useNotesStore()

  useEffect(() => { fetchNotes() }, [])

  const filtered = getFilteredNotes()
  const tags = getAllTags()
  const activeNote = notes.find(n => n.id === activeNoteId) ?? null

  const handleCreate = async () => {
    await createNote()
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar panel */}
      <div className="w-64 border-r border-white/[0.04] flex flex-col shrink-0 h-full">
        {/* Header */}
        <div className="px-4 pt-5 pb-3 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-base font-semibold text-text-primary">Notes</h1>
            <button
              onClick={handleCreate}
              className="w-7 h-7 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent flex items-center justify-center transition-all"
            >
              <Plus size={15} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-ghost" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full bg-surface-2 border border-white/[0.06] rounded-lg pl-8 pr-3 py-2 text-text-primary text-xs placeholder:text-text-ghost focus:border-accent/40 outline-none input-ring transition-all"
            />
          </div>
        </div>

        {/* Tags filter */}
        {tags.length > 0 && (
          <div className="px-4 pb-3 shrink-0">
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setTagFilter('')}
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
                  !tagFilter ? 'bg-accent/10 text-accent' : 'text-text-ghost hover:text-text-muted'
                }`}
              >
                All
              </button>
              {tags.slice(0, 6).map(tag => (
                <button
                  key={tag}
                  onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
                    tagFilter === tag ? 'bg-accent/10 text-accent' : 'text-text-ghost hover:text-text-muted'
                  }`}
                >
                  <Hash size={9} />
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1.5">
          {loading && notes.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10">
              <FileText size={28} className="text-text-ghost mx-auto mb-2" />
              <p className="text-xs text-text-muted">
                {search ? `No notes matching "${search}"` : 'No notes yet'}
              </p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filtered.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  active={note.id === activeNoteId}
                  onClick={() => setActiveNoteId(note.id)}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Editor panel */}
      <div className="flex-1 h-full overflow-hidden">
        <AnimatePresence mode="wait">
          {activeNote ? (
            <motion.div
              key={activeNote.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <NoteEditor note={activeNote} />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center px-8"
            >
              <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                <FileText size={28} className="text-accent" />
              </div>
              <p className="text-text-primary font-medium text-sm">Select a note to edit</p>
              <p className="text-text-muted text-xs mt-1 mb-5">Or create a new one to get started</p>
              <button
                onClick={handleCreate}
                className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all accent-glow"
              >
                <Plus size={15} /> New note
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
