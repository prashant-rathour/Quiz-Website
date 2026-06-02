import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { useQuiz } from '../context/QuizContext'
import { SCREENS } from '../utils/constants'
import PlayerList from '../components/PlayerList'

export default function PlayerLobby() {
  const {
    roomCode,
    playerName,
    gameState,
    setCurrentScreen,
  } = useQuiz()

  const players = gameState.players || []
  const prevPlayersRef = useRef(players.length)

  // Toast on new player joins
  useEffect(() => {
    if (players.length > prevPlayersRef.current) {
      const newest = players[players.length - 1]
      if (newest?.name !== playerName) {
        toast(`${newest?.name || 'A player'} joined the room`)
      }
    }
    prevPlayersRef.current = players.length
  }, [players, playerName])

  // Navigate when game starts
  useEffect(() => {
    if (gameState.status === 'active') {
      setCurrentScreen(SCREENS.PLAYER_GAME)
    }
  }, [gameState.status, setCurrentScreen])

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8 text-center"
      >
        {/* Waiting indicator */}
        <div className="space-y-4">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 mx-auto rounded-full bg-accent/10 border-2 border-accent/30
                       flex items-center justify-center"
          >
            <span className="text-3xl">⏳</span>
          </motion.div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Waiting for Host</h1>
            <p className="text-text-secondary mt-1">
              The game will start soon…
            </p>
          </div>
        </div>

        {/* Room info */}
        <div className="glass rounded-2xl p-5 space-y-1">
          <p className="text-text-secondary text-sm">Room</p>
          <p className="text-2xl font-bold font-mono text-accent tracking-widest">{roomCode}</p>
          <p className="text-text-secondary text-sm mt-2">
            You joined as <span className="text-text-primary font-semibold">{playerName}</span>
          </p>
        </div>

        {/* Player list */}
        <div className="glass rounded-2xl p-5 space-y-3 text-left">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Players in Room</h2>
            <span className="text-text-secondary text-sm font-mono">{players.length}</span>
          </div>
          <PlayerList players={players} />
        </div>

        {/* Pulse animation */}
        <div className="flex items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
              className="w-2 h-2 rounded-full bg-accent"
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}
