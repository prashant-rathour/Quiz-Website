import { motion } from 'motion/react'

const avatarColors = [
  'from-cyan-400 to-blue-500',
  'from-purple-400 to-pink-500',
  'from-amber-400 to-orange-500',
  'from-emerald-400 to-teal-500',
  'from-rose-400 to-red-500',
  'from-indigo-400 to-violet-500',
  'from-lime-400 to-green-500',
  'from-fuchsia-400 to-purple-500',
]

function getAvatarColor(index) {
  return avatarColors[index % avatarColors.length]
}

export default function PlayerList({ players = [] }) {
  return (
    <div className="space-y-2">
      {players.map((player, index) => (
        <motion.div
          key={player.id || index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.08, duration: 0.3 }}
          className="flex items-center gap-3 p-3 rounded-xl bg-bg-tertiary/40 border border-white/5"
        >
          {/* Avatar */}
          <div
            className={`
              w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarColor(index)}
              flex items-center justify-center
              text-sm font-bold text-white uppercase
              flex-shrink-0
            `}
          >
            {(player.name || '?').charAt(0)}
          </div>

          <span className="font-medium text-text-primary truncate">
            {player.name || `Player ${index + 1}`}
          </span>
        </motion.div>
      ))}

      {players.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-4">
          No players yet…
        </p>
      )}
    </div>
  )
}
