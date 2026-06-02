import { useEffect, useState, useCallback, useRef } from 'react'
import { io } from 'socket.io-client'
import { toast } from 'sonner'
import { WS_EVENTS } from '../utils/constants'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001'
let connectErrorShown = false

const initialGameState = {
  status: 'idle', // 'idle' | 'waiting' | 'active' | 'ended'
  players: [],
  currentQuestion: null,
  myAnswer: null,
  answerAcked: false,
  answerCount: { answered: 0, total: 0 },
  questionResult: null,
  finalLeaderboard: [],
  errorMessage: null,
}

export function useQuizSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [gameState, setGameState] = useState({ ...initialGameState })
  const [socketInstance, setSocketInstance] = useState(null)
  const socketRef = useRef(null)

  useEffect(() => {
    const socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socketRef.current = socket
    setSocketInstance(socket)

    socket.on('connect', () => {
      setIsConnected(true)
      connectErrorShown = false
    })

    socket.on('disconnect', () => {
      setIsConnected(false)
    })

    // ── Room events ──────────────────────────────
    socket.on(WS_EVENTS.ROOM_JOINED, (data) => {
      setGameState((prev) => ({
        ...prev,
        status: 'waiting',
        players: data.players || [],
        errorMessage: null,
      }))
    })

    socket.on(WS_EVENTS.HOST_JOINED, (data) => {
      setGameState((prev) => ({
        ...prev,
        status: 'waiting',
        players: data.players || [],
        errorMessage: null,
      }))
    })

    socket.on(WS_EVENTS.PLAYER_JOINED, (data) => {
      setGameState((prev) => ({
        ...prev,
        players: data.players || prev.players,
      }))
    })

    // ── Game events ──────────────────────────────
    socket.on(WS_EVENTS.GAME_STARTED, () => {
      setGameState((prev) => ({
        ...prev,
        status: 'active',
        errorMessage: null,
      }))
    })

    socket.on(WS_EVENTS.GAME_QUESTION, (data) => {
      setGameState((prev) => ({
        ...prev,
        currentQuestion: data,
        myAnswer: null,
        answerAcked: false,
        answerCount: { answered: 0, total: 0 },
        questionResult: null,
      }))
    })

    socket.on(WS_EVENTS.GAME_QUESTION_RESULT, (data) => {
      setGameState((prev) => ({
        ...prev,
        questionResult: data,
        players: data.scoreboard || prev.players,
      }))
    })

    socket.on(WS_EVENTS.GAME_ENDED, (data) => {
      setGameState((prev) => ({
        ...prev,
        status: 'ended',
        finalLeaderboard: data.leaderboard || data.players || [],
      }))
    })

    // ── Answer feedback events ──────────────────────
    socket.on(WS_EVENTS.GAME_ANSWER_COUNT, (data) => {
      setGameState((prev) => ({
        ...prev,
        answerCount: data,
      }))
    })

    socket.on(WS_EVENTS.GAME_ANSWER_ACK, () => {
      setGameState((prev) => ({
        ...prev,
        answerAcked: true,
      }))
    })

    // ── Error handling ───────────────────────────
    socket.on(WS_EVENTS.ERROR, (data) => {
      const msg = typeof data === 'string' ? data : data?.message || 'Something went wrong'
      setGameState((prev) => ({
        ...prev,
        errorMessage: msg,
      }))
      toast.error(msg)
    })

    socket.on('connect_error', () => {
      if (!connectErrorShown) {
        connectErrorShown = true
        toast.error('Connection failed — retrying…')
      }
    })

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
      setSocketInstance(null)
    }
  }, [])

  const sendMessage = useCallback((eventName, payload) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(eventName, payload)
    } else {
      toast.error('Not connected to server')
    }
  }, [])

  const resetGameState = useCallback(() => {
    setGameState({ ...initialGameState })
  }, [])

  return {
    socket: socketInstance,
    isConnected,
    gameState,
    setGameState,
    sendMessage,
    resetGameState,
  }
}
