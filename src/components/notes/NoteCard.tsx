import { motion } from 'framer-motion'
import { Pin, Trash2 } from 'lucide-react'
import type { Note } from '../../types'
import { useNotesStore } from '../../store/notesStore'
import dayjs from 'dayjs'

interface NoteCardProps {
  note: Note
  active: boolean
  onClick: () => void
}

export default function NoteCard({ note, active, onClick }: NoteCardProps) {
  const { deleteNote, togglePin } = useNotesStore()

  const preview = note.content
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
    .slice(0, 120)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group relative p-4 rounded-xl cursor-pointer transition-all border ${
        active
          ? 'bg-accent/10 border-accent/30'
          : 'glass glass-hover border-transparent'
      }`}
      onClick={onClick}
    >
      {/* Pin indicator */}
      {note.pinned && (
        <Pin size={11} className="absolute top-3 right-3 text-accent fill-accent" />
      )}

      <h3 className={`text-sm font-medium leading-snug truncate pr-4 ${
        active ? 'text-accent' : 'text-text-primary'
      }`}>
        {note.title || 'Untitled Note'}
      </h3>

      {preview && (
        <p className="text-xs text-text-muted mt-1 line-clamp-2 leading-relaxed">
          {preview}
        </p>
      )}

      {note.tags.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {note.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-accent/10 text-accent/80">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <p className="text-xs text-text-ghost mt-2">
        {dayjs(note.updated_at).fromNow()}
      </p>

      {/* Hover actions */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={e => { e.stopPropagation(); togglePin(note.id) }}
          className={`p-1.5 rounded-lg transition-all ${
            note.pinned
              ? 'text-accent bg-accent/10'
              : 'text-text-ghost hover:text-text-secondary hover:bg-white/[0.05]'
          }`}
        >
          <Pin size={11} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); deleteNote(note.id) }}
          className="p-1.5 rounded-lg text-text-ghost hover:text-ember hover:bg-ember/10 transition-all"
        >
          <Trash2 size={11} />
        </button>
      </div>
    </motion.div>
  )
}
