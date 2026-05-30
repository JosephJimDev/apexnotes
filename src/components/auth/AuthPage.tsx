import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { Eye, EyeOff, Loader2, Sparkles, ArrowLeft, CheckCircle2 } from 'lucide-react'

type Mode = 'signin' | 'signup' | 'forgot'

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setSuccess('Account created! Check your email to verify.')
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
        setSuccess('Password reset link sent to your email.')
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const labels: Record<Mode, { title: string; subtitle: string; btn: string }> = {
    signin: { title: 'Welcome back', subtitle: 'Sign in to your workspace', btn: 'Sign in' },
    signup: { title: 'Create account', subtitle: 'Start your productivity journey', btn: 'Create account' },
    forgot: { title: 'Reset password', subtitle: 'Enter your email to get a reset link', btn: 'Send reset link' },
  }

  const current = labels[mode]

  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-jade/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center accent-glow">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-xl font-semibold tracking-tight text-text-primary">Apex</span>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-elevated">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Header */}
              <div className="mb-6">
                {mode !== 'signin' && (
                  <button
                    onClick={() => { setMode('signin'); setError(null); setSuccess(null) }}
                    className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-sm mb-4 transition-colors"
                  >
                    <ArrowLeft size={14} /> Back to sign in
                  </button>
                )}
                <h1 className="text-2xl font-semibold text-text-primary">{current.title}</h1>
                <p className="text-text-secondary text-sm mt-1">{current.subtitle}</p>
              </div>

              {/* Success/Error */}
              <AnimatePresence>
                {(error || success) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-4 px-4 py-3 rounded-xl text-sm flex items-start gap-2 ${
                      error ? 'bg-ember/10 text-ember border border-ember/20' : 'bg-jade/10 text-jade border border-jade/20'
                    }`}
                  >
                    {success && <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
                    <span>{error || success}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-4 py-3 text-text-primary text-sm placeholder:text-text-ghost focus:border-accent/50 focus:bg-surface-4 transition-all outline-none input-ring"
                  />
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <label className="block text-sm text-text-secondary mb-1.5">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        minLength={6}
                        className="w-full bg-surface-3 border border-white/[0.06] rounded-xl px-4 py-3 pr-11 text-text-primary text-sm placeholder:text-text-ghost focus:border-accent/50 focus:bg-surface-4 transition-all outline-none input-ring"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'signin' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => { setMode('forgot'); setError(null) }}
                      className="text-xs text-text-muted hover:text-accent transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-medium py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2 accent-glow"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {current.btn}
                </button>
              </form>

              {/* Switch mode */}
              {mode === 'signin' && (
                <p className="mt-5 text-center text-sm text-text-muted">
                  Don't have an account?{' '}
                  <button onClick={() => { setMode('signup'); setError(null) }} className="text-accent hover:text-accent-hover transition-colors">
                    Sign up
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p className="mt-5 text-center text-sm text-text-muted">
                  Already have an account?{' '}
                  <button onClick={() => { setMode('signin'); setError(null) }} className="text-accent hover:text-accent-hover transition-colors">
                    Sign in
                  </button>
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-center text-xs text-text-ghost mt-6">
          Secured with end-to-end encryption
        </p>
      </motion.div>
    </div>
  )
}
