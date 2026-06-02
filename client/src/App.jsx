import { AnimatePresence, motion } from 'motion/react'
import { QuizProvider, useQuiz } from './context/QuizContext'
import { SCREENS } from './utils/constants'
import Toast from './components/Toast'

import Home from './pages/Home'
import HostLobby from './pages/HostLobby'
import HostGame from './pages/HostGame'
import PlayerJoin from './pages/PlayerJoin'
import PlayerLobby from './pages/PlayerLobby'
import PlayerGame from './pages/PlayerGame'
import Leaderboard from './pages/Leaderboard'

const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3 },
}

function ScreenRouter() {
  const { currentScreen } = useQuiz()

  const screens = {
    [SCREENS.HOME]: Home,
    [SCREENS.HOST_LOBBY]: HostLobby,
    [SCREENS.HOST_GAME]: HostGame,
    [SCREENS.PLAYER_JOIN]: PlayerJoin,
    [SCREENS.PLAYER_LOBBY]: PlayerLobby,
    [SCREENS.PLAYER_GAME]: PlayerGame,
    [SCREENS.LEADERBOARD]: Leaderboard,
  }

  const ActivePage = screens[currentScreen] || Home

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentScreen}
        initial={pageTransition.initial}
        animate={pageTransition.animate}
        exit={pageTransition.exit}
        transition={pageTransition.transition}
        className="flex-1 flex flex-col"
      >
        <ActivePage />
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <QuizProvider>
      <Toast />
      <ScreenRouter />
    </QuizProvider>
  )
}
