import { useState } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useQuiz } from '../context/QuizContext'
import { SCREENS } from '../utils/constants'

const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

export default function Home() {
  const { setRole, setRoomCode, setCurrentScreen } = useQuiz()
  const [loading, setLoading] = useState(false)

  async function handleCreateQuiz() {
    setLoading(true)
    try {
      const res = await fetch(`${SERVER}/api/rooms`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to create room')
      const data = await res.json()
      const code = data.roomCode || data.code || data.room?.code
      if (!code) throw new Error('No room code returned')
      setRoomCode(code)
      setRole('host')
      setCurrentScreen(SCREENS.HOST_LOBBY)
      toast.success(`Room ${code} created!`)
    } catch (err) {
      toast.error(err.message || 'Could not create room')
    } finally {
      setLoading(false)
    }
  }

  function handleJoinQuiz() {
    setRole('player')
    setCurrentScreen(SCREENS.PLAYER_JOIN)
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-grid relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="max-w-lg w-full text-center space-y-10 relative z-10"
      >
        {/* Logo / Title */}
        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-6xl sm:text-7xl font-extrabold tracking-tight"
          >
            <span className="text-glow bg-gradient-to-r from-accent via-cyan-300 to-accent bg-clip-text text-transparent">
              Quiz
            </span>
            <span className="text-text-primary">Duel</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-text-secondary text-lg sm:text-xl"
          >
            Real-time multiplayer quiz battles
          </motion.p>
        </div>

        {/* Decorative divider */}
        <div className="flex items-center gap-4 px-8">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-accent/30" />
          <div className="w-2 h-2 rounded-full bg-accent/40" />
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-accent/30" />
        </div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <motion.button
            onClick={handleCreateQuiz}
            disabled={loading}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="flex-1 py-4 px-8 rounded-xl font-bold text-lg
                       bg-gradient-to-r from-accent to-cyan-400 text-bg-primary
                       hover:brightness-110 transition-all
                       glow-accent-strong cursor-pointer
                       disabled:opacity-60 disabled:cursor-wait
                       min-h-[56px]"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating…
              </span>
            ) : (
              <>🎮 Create Quiz</>
            )}
          </motion.button>

          <motion.button
            onClick={handleJoinQuiz}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="flex-1 py-4 px-8 rounded-xl font-bold text-lg
                       glass border border-accent/20 text-accent
                       hover:bg-accent/10 transition-all cursor-pointer
                       min-h-[56px]"
          >
            🚀 Join Quiz
          </motion.button>
        </motion.div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-text-secondary/50 text-xs"
        >
          Challenge friends • Upload your own questions • Play in real time
        </motion.p>
      </motion.div>
    </div>
  )
}
