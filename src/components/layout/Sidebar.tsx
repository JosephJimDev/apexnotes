import { motion } from 'framer-motion'
import { CheckSquare, FileText, Settings, LogOut, Sparkles, ChevronRight } from 'lucide-react'
import type { AppView } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { useTodosStore } from '../../store/todosStore'

interface SidebarProps {
  view: AppView
  onViewChange: (view: AppView) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export default function Sidebar({ view, onViewChange, collapsed, onToggleCollapse }: SidebarProps) {
  const { user, signOut } = useAuthStore()
  const todos = useTodosStore(s => s.todos)
  const activeTodos = todos.filter(t => !t.completed).length

  const navItems = [
    {
      id: 'todos' as AppView,
      label: 'Tasks',
      icon: CheckSquare,
      badge: activeTodos > 0 ? activeTodos : null,
    },
    {
      id: 'notes' as AppView,
      label: 'Notes',
      icon: FileText,
      badge: null,
    },
    {
      id: 'settings' as AppView,
      label: 'Settings',
      icon: Settings,
      badge: null,
    },
  ]

  const avatarLetter = user?.email?.[0].toUpperCase() ?? '?'

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="h-full bg-surface-1 border-r border-white/[0.04] flex flex-col shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-white/[0.04] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0 accent-glow">
            <Sparkles size={14} className="text-white" />
          </div>
          <AnimatedLabel collapsed={collapsed} text="Apex" className="font-semibold text-text-primary tracking-tight" />
        </div>
        <button
          onClick={onToggleCollapse}
          className="ml-auto shrink-0 text-text-ghost hover:text-text-secondary transition-colors"
        >
          <motion.div animate={{ rotate: collapsed ? 0 : 180 }}>
            <ChevronRight size={14} />
          </motion.div>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const active = view === item.id
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left relative group ${
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.03]'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 bg-accent/10 rounded-xl"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <item.icon size={17} className="shrink-0 relative z-10" />
              <AnimatedLabel collapsed={collapsed} text={item.label} className="text-sm font-medium relative z-10" />
              {item.badge !== null && !collapsed && (
                <span className="ml-auto bg-accent/20 text-accent text-xs font-medium px-1.5 py-0.5 rounded-md relative z-10">
                  {item.badge}
                </span>
              )}
              {item.badge !== null && collapsed && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
              )}
            </button>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-2 border-t border-white/[0.04] shrink-0">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-jade flex items-center justify-center text-white text-xs font-bold shrink-0">
            {avatarLetter}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs text-text-primary truncate">{user?.email}</p>
            </div>
          )}
          <button
            onClick={signOut}
            className="text-text-ghost hover:text-ember transition-colors shrink-0"
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </motion.aside>
  )
}

function AnimatedLabel({ collapsed, text, className }: { collapsed: boolean; text: string; className?: string }) {
  return (
    <motion.span
      animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto' }}
      transition={{ duration: 0.2 }}
      className={`overflow-hidden whitespace-nowrap ${className}`}
    >
      {text}
    </motion.span>
  )
}
