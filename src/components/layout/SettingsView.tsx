import { motion } from 'framer-motion'
import { Shield, Bell, Palette, LogOut, ChevronRight } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useTodosStore } from '../../store/todosStore'
import { useNotesStore } from '../../store/notesStore'

export default function SettingsView() {
  const { user, signOut } = useAuthStore()
  const todosCount = useTodosStore(s => s.todos.length)
  const notesCount = useNotesStore(s => s.notes.length)

  const stats = [
    { label: 'Total tasks', value: todosCount },
    { label: 'Total notes', value: notesCount },
    { label: 'Member since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—' },
  ]

  return (
    <div className="max-w-xl mx-auto px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-text-primary mb-6">Settings</h1>

        {/* Profile card */}
        <div className="glass rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-jade flex items-center justify-center text-white text-lg font-bold shrink-0">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div>
              <p className="text-text-primary font-medium text-sm">{user?.email}</p>
              <p className="text-text-muted text-xs mt-0.5">Free plan · Unlimited workspace</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {stats.map(s => (
              <div key={s.label} className="bg-surface-3 rounded-xl p-3 text-center">
                <p className="text-lg font-semibold text-text-primary">{s.value}</p>
                <p className="text-xs text-text-muted mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className="glass rounded-2xl overflow-hidden mb-4">
          <div className="px-5 py-3 border-b border-white/[0.04]">
            <p className="text-xs text-text-muted font-medium uppercase tracking-wider">Preferences</p>
          </div>
          {[
            { icon: Palette, label: 'Appearance', sub: 'Dark mode · Compact' },
            { icon: Bell, label: 'Notifications', sub: 'Due date reminders' },
            { icon: Shield, label: 'Privacy & Security', sub: 'Data is encrypted at rest' },
          ].map(item => (
            <button
              key={item.label}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors border-b border-white/[0.04] last:border-0"
            >
              <div className="w-8 h-8 rounded-lg bg-surface-3 flex items-center justify-center shrink-0">
                <item.icon size={15} className="text-text-secondary" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm text-text-primary">{item.label}</p>
                <p className="text-xs text-text-muted">{item.sub}</p>
              </div>
              <ChevronRight size={14} className="text-text-ghost" />
            </button>
          ))}
        </div>

        {/* Account */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.04]">
            <p className="text-xs text-text-muted font-medium uppercase tracking-wider">Account</p>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-4 px-5 py-4 hover:bg-ember/5 transition-colors text-ember group"
          >
            <div className="w-8 h-8 rounded-lg bg-ember/10 flex items-center justify-center shrink-0">
              <LogOut size={15} />
            </div>
            <span className="text-sm font-medium">Sign out</span>
          </button>
        </div>

        <p className="text-center text-xs text-text-ghost mt-6">
          Apex v1.0 · Built with Supabase + React
        </p>
      </motion.div>
    </div>
  )
}
