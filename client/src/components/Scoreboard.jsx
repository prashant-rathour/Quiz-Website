import { motion, AnimatePresence } from 'motion/react'
import { formatScore, getOrdinal } from '../utils/helpers'

const rankColors = ['text-amber-400', 'text-gray-300', 'text-amber-600']
const rankIcons = ['🥇', '🥈', '🥉']

export default function Scoreboard({ players = [], highlightId }) {
  const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0))

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-3">
        Scoreboard
      </h3>

      <div className="space-y-1">
        <AnimatePresence mode="popLayout">
          {sorted.map((player, index) => {
            const isHighlighted = highlightId && player.id === highlightId
            return (
              <motion.div
                key={player.id || player.name}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-colors
                  ${isHighlighted
                    ? 'bg-accent/10 border border-accent/20'
                    : 'hover:bg-white/5'}
                `}
              >
                {/* Rank */}
                <span className="w-8 text-center flex-shrink-0">
                  {index < 3 ? (
                    <span className="text-lg">{rankIcons[index]}</span>
                  ) : (
                    <span className="text-sm text-text-secondary font-mono">
                      {getOrdinal(index + 1)}
                    </span>
                  )}
                </span>

                {/* Name */}
                <span
                  className={`flex-1 font-medium truncate ${
                    isHighlighted ? 'text-accent' : 'text-text-primary'
                  }`}
                >
                  {player.name}
                  {isHighlighted && (
                    <span className="text-xs text-accent/60 ml-1">(you)</span>
                  )}
                </span>

                {/* Score */}
                <span
                  className={`font-mono font-bold text-sm ${
                    index < 3 ? rankColors[index] : 'text-text-secondary'
                  }`}
                >
                  {formatScore(player.score || 0)}
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {sorted.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-4">
          No scores yet
        </p>
      )}
    </div>
  )
}
