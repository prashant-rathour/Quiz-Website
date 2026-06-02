import { createContext, useContext, useState, useCallback } from 'react'
import { useQuizSocket } from '../hooks/useQuizSocket'
import { SCREENS } from '../utils/constants'

const QuizContext = createContext(null)

export function QuizProvider({ children }) {
  const [role, setRole] = useState(null) // 'host' | 'player'
  const [roomCode, setRoomCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [currentScreen, setCurrentScreen] = useState(SCREENS.HOME)

  const {
    socket,
    isConnected,
    gameState,
    setGameState,
    sendMessage,
    resetGameState,
  } = useQuizSocket()

  const resetGame = useCallback(() => {
    setRole(null)
    setRoomCode('')
    setPlayerName('')
    setCurrentScreen(SCREENS.HOME)
    resetGameState()
  }, [resetGameState])

  const value = {
    // identity
    role,
    setRole,
    roomCode,
    setRoomCode,
    playerName,
    setPlayerName,

    // navigation
    currentScreen,
    setCurrentScreen,

    // socket
    socket,
    isConnected,
    gameState,
    setGameState,
    sendMessage,

    // actions
    resetGame,
  }

  return (
    <QuizContext.Provider value={value}>
      {children}
    </QuizContext.Provider>
  )
}

export function useQuiz() {
  const ctx = useContext(QuizContext)
  if (!ctx) throw new Error('useQuiz must be used within a QuizProvider')
  return ctx
}
