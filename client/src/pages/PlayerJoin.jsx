import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useQuiz } from '../context/QuizContext'
import { SCREENS, WS_EVENTS } from '../utils/constants'

export default function PlayerJoin() {
  const {
    setRoomCode,
    setPlayerName,
    setCurrentScreen,
    sendMessage,
    gameState,
    socket,
  } = useQuiz()

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Navigate when successfully joined
  useEffect(() => {
    if (gameState.status === 'waiting') {
      setCurrentScreen(SCREENS.PLAYER_LOBBY)
    }
  }, [gameState.status, setCurrentScreen])

  // Show error from server
  useEffect(() => {
    if (gameState.errorMessage) {
      setError(gameState.errorMessage)
      setSubmitting(false)
    }
  }, [gameState.errorMessage])

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const trimmedCode = code.trim().toUpperCase()
    const trimmedName = name.trim()

    if (!trimmedCode) {
      setError('Please enter a room code')
      return
    }
    if (!trimmedName) {
      setError('Please enter your name')
      return
    }

    setSubmitting(true)
    setRoomCode(trimmedCode)
    setPlayerName(trimmedName)
    sendMessage(WS_EVENTS.ROOM_JOIN, {
      roomCode: trimmedCode,
      playerName: trimmedName,
    })

    // Timeout fallback
    setTimeout(() => {
      setSubmitting(false)
    }, 5000)
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold"
          >
            Join a Quiz
          </motion.h1>
          <p className="text-text-secondary">Enter the room code from your host</p>
        </div>

        {/* Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 sm:p-8 space-y-5"
        >
          {/* Room code */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              Room Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="ABCDEF"
              maxLength={6}
              className="w-full px-5 py-4 rounded-xl bg-bg-primary/60 border border-bg-tertiary
                         text-2xl font-mono font-bold text-center tracking-[0.3em] text-accent
                         placeholder:text-text-secondary/30 placeholder:tracking-[0.3em]
                         focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20
                         transition-all uppercase"
              autoFocus
            />
          </div>

          {/* Player name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              maxLength={20}
              className="w-full px-5 py-4 rounded-xl bg-bg-primary/60 border border-bg-tertiary
                         text-lg font-medium text-text-primary
                         placeholder:text-text-secondary/40
                         focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20
                         transition-all"
            />
          </div>

          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-danger text-sm font-medium text-center bg-danger/10 rounded-lg px-3 py-2"
            >
              {error}
            </motion.p>
          )}

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={!submitting ? { scale: 1.02 } : {}}
            whileTap={!submitting ? { scale: 0.98 } : {}}
            className="w-full py-4 rounded-xl font-bold text-lg
                       bg-gradient-to-r from-accent to-cyan-400 text-bg-primary
                       hover:brightness-110 transition-all cursor-pointer
                       glow-accent-strong
                       disabled:opacity-60 disabled:cursor-wait
                       min-h-[56px]"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Joining…
              </span>
            ) : (
              'Join Game'
            )}
          </motion.button>
        </motion.form>

        {/* Back */}
        <button
          onClick={() => {
            setCurrentScreen(SCREENS.HOME)
          }}
          className="block mx-auto text-text-secondary hover:text-accent text-sm transition-colors cursor-pointer"
        >
          ← Back to Home
        </button>
      </motion.div>
    </div>
  )
}
