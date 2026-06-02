import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useQuiz } from '../context/QuizContext'
import { SCREENS } from '../utils/constants'
import { formatScore, getOrdinal } from '../utils/helpers'

const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

const trophies = ['🥇', '🥈', '🥉']
const podiumHeights = ['h-40', 'h-32', 'h-24']
const podiumColors = [
  'from-amber-500/40 to-amber-600/10 border-amber-500/40',
  'from-gray-400/30 to-gray-500/10 border-gray-400/30',
  'from-amber-700/30 to-amber-800/10 border-amber-700/30',
]
const crownColors = [
  'text-amber-400',
  'text-gray-400',
  'text-amber-600',
]

export default function Leaderboard() {
  const {
    role,
    gameState,
    resetGame,
    setRole,
    setRoomCode,
    setCurrentScreen,
  } = useQuiz()

  const [showConfetti, setShowConfetti] = useState(false)

  const leaderboard = gameState.finalLeaderboard || []
  const sorted = [...leaderboard].sort((a, b) => (b.score || 0) - (a.score || 0))
  const top3 = sorted.slice(0, 3)
  const rest = sorted.slice(3, 10) // Show up to rank 10

  // Rearrange top 3 for podium display: [2nd, 1st, 3rd]
  const podiumOrder = top3.length >= 3
    ? [top3[1], top3[0], top3[2]]
    : top3

  // Trigger celebration effect
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(true), 600)
    return () => clearTimeout(timer)
  }, [])

  async function handlePlayAgain() {
    try {
      const res = await fetch(`${SERVER}/api/rooms`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to create room')
      const data = await res.json()
      const code = data.roomCode || data.code || data.room?.code
      resetGame()
      setRole('host')
      setRoomCode(code)
      setCurrentScreen(SCREENS.HOST_LOBBY)
      toast.success(`New room ${code} created!`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  function handleBackHome() {
    resetGame()
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Celebration particles */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ['#fbbf24', '#22d3ee', '#4ade80', '#f87171', '#a78bfa', '#fb923c'][i % 6],
              }}
              initial={{ y: -20, opacity: 1, scale: 1 }}
              animate={{
                y: window.innerHeight + 50,
                opacity: [1, 1, 0],
                scale: [1, 1.5, 0.5],
                x: (Math.random() - 0.5) * 200,
                rotate: Math.random() * 720,
              }}
              transition={{
                duration: 2.5 + Math.random() * 2,
                delay: Math.random() * 1.5,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl w-full space-y-8 relative z-10"
      >
        {/* Header with celebration */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 12 }}
            className="text-6xl sm:text-7xl"
          >
            🏆
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl font-extrabold"
          >
            Final Results
          </motion.h1>
          {top3[0] && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-text-secondary text-lg"
            >
              🎉 <span className="text-accent font-bold">{top3[0].name}</span> wins the game!
            </motion.p>
          )}
        </div>

        {/* Podium for top 3 */}
        {top3.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-end justify-center gap-3 sm:gap-5 px-4"
          >
            {podiumOrder.map((player, displayIdx) => {
              // Map display position back to actual rank
              const actualIdx = top3.length >= 3
                ? [1, 0, 2][displayIdx]
                : displayIdx
              const rank = actualIdx
              const isWinner = rank === 0

              return (
                <motion.div
                  key={player?.id || displayIdx}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + displayIdx * 0.2, type: 'spring', stiffness: 100 }}
                  className="flex flex-col items-center flex-1 max-w-[180px]"
                >
                  {/* Player info */}
                  <div className="text-center mb-3 space-y-1">
                    {/* Crown animation for winner */}
                    {isWinner && (
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="text-4xl"
                      >
                        👑
                      </motion.div>
                    )}
                    <span className={`text-3xl sm:text-4xl ${isWinner ? 'text-4xl sm:text-5xl' : ''}`}>
                      {trophies[rank]}
                    </span>
                    <p className={`font-bold truncate max-w-[140px] ${isWinner ? 'text-lg text-accent' : 'text-sm sm:text-base'}`}>
                      {player?.name || '—'}
                    </p>
                    <motion.p
                      className={`font-mono font-bold text-sm ${crownColors[rank]}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1 + rank * 0.15, type: 'spring' }}
                    >
                      {formatScore(player?.score || 0)} pts
                    </motion.p>
                  </div>

                  {/* Podium block */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    transition={{ delay: 0.8 + displayIdx * 0.2, duration: 0.5 }}
                    className="w-full overflow-hidden"
                  >
                    <div
                      className={`
                        w-full ${podiumHeights[rank]} rounded-t-xl
                        bg-gradient-to-t ${podiumColors[rank]}
                        border border-b-0
                        flex items-start justify-center pt-3
                        ${isWinner ? 'glow-accent' : ''}
                      `}
                    >
                      <span className="text-2xl font-extrabold text-text-secondary/50 font-mono">
                        {rank + 1}
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              )
            })}
          </motion.div>
        )}

        {/* Rankings list (4th–10th) */}
        {rest.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="glass rounded-2xl p-4 sm:p-5 space-y-1"
          >
            <p className="text-text-secondary text-xs uppercase tracking-wider font-semibold mb-2">
              Rankings
            </p>
            {rest.map((player, i) => (
              <motion.div
                key={player.id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.3 + i * 0.05 }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <span className="w-8 text-center text-text-secondary font-mono text-sm">
                  {getOrdinal(i + 4)}
                </span>
                <span className="flex-1 font-medium truncate">{player.name}</span>
                <span className="font-mono text-sm text-text-secondary font-bold">
                  {formatScore(player.score || 0)}
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Host disconnected */}
        {gameState.errorMessage?.toLowerCase().includes('disconnect') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-xl p-4 text-center text-danger font-semibold"
          >
            ⚠️ Host disconnected — game ended early
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          {role === 'host' ? (
            <motion.button
              onClick={handlePlayAgain}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 py-4 rounded-xl font-bold text-lg
                         bg-gradient-to-r from-accent to-cyan-400 text-bg-primary
                         glow-accent-strong hover:brightness-110 transition-all
                         cursor-pointer min-h-[56px]"
            >
              🔄 Play Again
            </motion.button>
          ) : (
            <motion.button
              onClick={handleBackHome}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 py-4 rounded-xl font-bold text-lg
                         bg-gradient-to-r from-accent to-cyan-400 text-bg-primary
                         glow-accent-strong hover:brightness-110 transition-all
                         cursor-pointer min-h-[56px]"
            >
              🏠 Back to Home
            </motion.button>
          )}
        </motion.div>
      </motion.div>
    </div>
  )
}
