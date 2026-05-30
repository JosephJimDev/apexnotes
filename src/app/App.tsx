import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import type { AppView } from '../types'
import AuthPage from '../components/auth/AuthPage'
import Sidebar from '../components/layout/Sidebar'
import TodosView from '../components/todos/TodosView'
import NotesView from '../components/notes/NotesView'
import SettingsView from '../components/layout/SettingsView'

// Loading screen
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
        <p className="text-text-muted text-sm">Loading...</p>
      </div>
    </div>
  )
}

export default function App() {
  const { user, loading } = useAuth()
  const [view, setView] = useState<AppView>('todos')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  if (loading) return <LoadingScreen />
  if (!user) return <AuthPage />

  return (
    <div className="flex h-screen bg-surface-0 overflow-hidden">
      {/* Background accent blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-jade/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <Sidebar
        view={view}
        onViewChange={setView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main content */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full"
          >
            {view === 'todos' && <TodosView />}
            {view === 'notes' && <NotesView />}
            {view === 'settings' && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
