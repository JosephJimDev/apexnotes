import { useState, useEffect, useRef, useCallback } from 'react'

import { Eye, Edit3, Tag, X, Pin, PinOff, Trash2 } from 'lucide-react'
import type { Note } from '../../types'
import { useNotesStore } from '../../store/notesStore'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import debounce from 'lodash.debounce'

interface NoteEditorProps {
  note: Note
}

export default function NoteEditor({ note }: NoteEditorProps) {
  const { updateNote, deleteNote, togglePin, setActiveNoteId } = useNotesStore()
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [tagInput, setTagInput] = useState('')
  const [preview, setPreview] = useState(false)
  const [tags, setTags] = useState<string[]>(note.tags)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  // Sync when note changes
  useEffect(() => {
    setTitle(note.title)
    setContent(note.content)
    setTags(note.tags)
  }, [note.id])

  // Debounced save
  const debouncedSave = useCallback(
    debounce(async (id: string, updates: Partial<Note>) => {
      await updateNote(id, updates)
    }, 800),
    []
  )

  const handleTitleChange = (val: string) => {
    setTitle(val)
    debouncedSave(note.id, { title: val })
  }

  const handleContentChange = (val: string) => {
    setContent(val)
    debouncedSave(note.id, { content: val })
  }

  const addTag = (tag: string) => {
    const t = tag.trim().toLowerCase().replace(/\s+/g, '-')
    if (!t || tags.includes(t)) return
    const newTags = [...tags, t]
    setTags(newTags)
    updateNote(note.id, { tags: newTags })
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    const newTags = tags.filter(t => t !== tag)
    setTags(newTags)
    updateNote(note.id, { tags: newTags })
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0
  const charCount = content.length

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-white/[0.04] shrink-0">
        <div className="flex items-center gap-1 bg-surface-2 rounded-lg p-0.5">
          <button
            onClick={() => setPreview(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              !preview ? 'bg-accent/15 text-accent' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <Edit3 size={12} /> Edit
          </button>
          <button
            onClick={() => setPreview(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              preview ? 'bg-accent/15 text-accent' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <Eye size={12} /> Preview
          </button>
        </div>

        <div className="flex-1" />

        <span className="text-xs text-text-ghost">{wordCount} words</span>

        <button
          onClick={() => togglePin(note.id)}
          className={`p-2 rounded-lg transition-all ${
            note.pinned ? 'text-accent bg-accent/10' : 'text-text-ghost hover:text-text-secondary hover:bg-white/[0.05]'
          }`}
          title={note.pinned ? 'Unpin' : 'Pin'}
        >
          {note.pinned ? <PinOff size={14} /> : <Pin size={14} />}
        </button>
        <button
          onClick={() => { deleteNote(note.id); setActiveNoteId(null) }}
          className="p-2 rounded-lg text-text-ghost hover:text-ember hover:bg-ember/10 transition-all"
          title="Delete note"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        {/* Title */}
        <div className="px-6 pt-6">
          <input
            value={title}
            onChange={e => handleTitleChange(e.target.value)}
            placeholder="Note title..."
            className="w-full bg-transparent text-2xl font-semibold text-text-primary placeholder:text-text-ghost outline-none border-none"
          />
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2 px-6 py-3 flex-wrap">
          {tags.map(tag => (
            <span key={tag} className="flex items-center gap-1 text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full">
              #{tag}
              <button onClick={() => removeTag(tag)} className="hover:text-ember transition-colors">
                <X size={10} />
              </button>
            </span>
          ))}
          <div className="flex items-center gap-1 text-xs text-text-muted">
            <Tag size={11} />
            <input
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => {
                if ((e.key === 'Enter' || e.key === ',') && tagInput) {
                  e.preventDefault()
                  addTag(tagInput)
                }
              }}
              placeholder="Add tag..."
              className="bg-transparent outline-none placeholder:text-text-ghost text-text-secondary w-20"
            />
          </div>
        </div>

        {/* Editor / Preview */}
        <div className="px-6 pb-6">
          {preview ? (
            <div className="markdown-content min-h-[300px]">
              {content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
              ) : (
                <p className="text-text-ghost italic text-sm">Nothing to preview yet...</p>
              )}
            </div>
          ) : (
            <textarea
              ref={contentRef}
              value={content}
              onChange={e => handleContentChange(e.target.value)}
              placeholder={`Start writing... (Markdown supported)\n\n# Heading\n**Bold**, *italic*, \`code\``}
              className="w-full bg-transparent text-sm text-text-secondary placeholder:text-text-ghost outline-none resize-none leading-relaxed min-h-[400px] font-mono"
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-2 border-t border-white/[0.04] flex items-center gap-4 shrink-0">
        <span className="text-xs text-text-ghost">{charCount} chars</span>
        <span className="text-xs text-text-ghost">Markdown supported</span>
        <span className="text-xs text-jade ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-jade inline-block" />
          Auto-saved
        </span>
      </div>
    </div>
  )
}
