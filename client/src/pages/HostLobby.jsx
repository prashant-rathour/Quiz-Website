import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { toast } from 'sonner'
import { useQuiz } from '../context/QuizContext'
import { SCREENS, WS_EVENTS, MIN_PLAYERS } from '../utils/constants'
import CopyButton from '../components/CopyButton'
import PlayerList from '../components/PlayerList'
import ManualQuestionForm from '../components/ManualQuestionForm'
import QuestionPreview from '../components/QuestionPreview'

const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

const TABS = [
  { key: 'pdf', label: '📄 Upload PDF' },
  { key: 'manual', label: '✏️ Manual Entry' },
]

export default function HostLobby() {
  const {
    roomCode,
    gameState,
    sendMessage,
    setCurrentScreen,
    socket,
  } = useQuiz()

  const [questionsUploaded, setQuestionsUploaded] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('pdf')

  // PDF tab state
  const [pdfQuestions, setPdfQuestions] = useState([])
  const [dragging, setDragging] = useState(false)
  const pdfInputRef = useRef(null)

  // Manual tab state
  const [manualQuestions, setManualQuestions] = useState([])

  const prevPlayersRef = useRef(gameState.players.length)

  const players = gameState.players || []

  // Toast when new player joins
  useEffect(() => {
    if (players.length > prevPlayersRef.current) {
      const newest = players[players.length - 1]
      toast.success(`${newest?.name || 'A player'} joined!`)
    }
    prevPlayersRef.current = players.length
  }, [players])

  // Navigate when game starts
  useEffect(() => {
    if (gameState.status === 'active') {
      setCurrentScreen(SCREENS.HOST_GAME)
    }
  }, [gameState.status, setCurrentScreen])

  // Join room as host on mount
  useEffect(() => {
    if (socket && roomCode) {
      sendMessage(WS_EVENTS.HOST_JOIN, { roomCode })
    }
  }, [socket, roomCode, sendMessage])

  /* ── PDF Upload ─────────────────────────────────── */

  async function handlePdfUpload(file) {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Please upload a valid PDF file')
      return
    }

    setUploading(true)
    try {
      const form = new FormData()
      form.append('pdf', file)

      const res = await fetch(`${SERVER}/api/rooms/${roomCode}/upload-pdf`, {
        method: 'POST',
        body: form,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || err.message || 'PDF upload failed')
      }

      const data = await res.json()
      if (!data.questions?.length) {
        toast.error('No questions could be parsed from this PDF')
        return
      }

      setPdfQuestions(data.questions)
      toast.success(`${data.count ?? data.questions.length} questions parsed from PDF!`)
    } catch (err) {
      toast.error(err.message || 'Failed to upload PDF')
    } finally {
      setUploading(false)
    }
  }

  function handlePdfFileChange(e) {
    const file = e.target.files?.[0]
    if (file) handlePdfUpload(file)
    e.target.value = ''
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handlePdfUpload(file)
  }, [roomCode])

  function handleDragOver(e) {
    e.preventDefault()
    setDragging(true)
  }

  function handleDragLeave(e) {
    e.preventDefault()
    setDragging(false)
  }

  async function confirmPdfQuestions() {
    setUploading(true)
    try {
      const res = await fetch(`${SERVER}/api/rooms/${roomCode}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: pdfQuestions }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || err.message || 'Upload failed')
      }
      setQuestionsUploaded(true)
      toast.success('Questions confirmed!')
    } catch (err) {
      toast.error(err.message || 'Failed to confirm questions')
    } finally {
      setUploading(false)
    }
  }

  /* ── Manual Entry ───────────────────────────────── */

  function handleAddManualQuestion(q) {
    setManualQuestions((prev) => [...prev, q])
  }

  function handleRemoveManualQuestion(index) {
    setManualQuestions((prev) => prev.filter((_, i) => i !== index))
  }

  function handleRemovePdfQuestion(index) {
    setPdfQuestions((prev) => prev.filter((_, i) => i !== index))
  }

  async function confirmManualQuestions() {
    if (!manualQuestions.length) {
      toast.error('Add at least one question first')
      return
    }

    setUploading(true)
    try {
      const res = await fetch(`${SERVER}/api/rooms/${roomCode}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: manualQuestions }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || err.message || 'Upload failed')
      }
      setQuestionsUploaded(true)
      toast.success('Questions uploaded successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to upload questions')
    } finally {
      setUploading(false)
    }
  }

  /* ── Start Game ─────────────────────────────────── */

  function handleStartGame() {
    sendMessage(WS_EVENTS.GAME_START, { roomCode })
  }

  const canStart = questionsUploaded && players.length >= MIN_PLAYERS

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold">Game Lobby</h1>
          <p className="text-text-secondary">Share the room code with players</p>
        </div>

        {/* Room Code Display */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 sm:p-8 text-center glow-accent"
        >
          <p className="text-text-secondary text-sm uppercase tracking-wider mb-2 font-semibold">
            Room Code
          </p>
          <div className="flex items-center justify-center gap-4">
            <span className="text-4xl sm:text-5xl font-extrabold font-mono tracking-[0.3em] text-accent">
              {roomCode}
            </span>
            <CopyButton text={roomCode} />
          </div>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6">
          {/* Questions Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Questions</h2>
              {questionsUploaded && (
                <span className="text-success text-sm font-medium flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Uploaded
                </span>
              )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`
                    px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border
                    ${activeTab === tab.key
                      ? 'bg-accent/15 text-accent border-accent/30'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/5 border-transparent'}
                  `}
                  style={activeTab === tab.key ? { boxShadow: '0 0 12px rgba(34,211,238,0.12)' } : {}}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'pdf' ? (
                <motion.div
                  key="pdf"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Drag-and-drop area */}
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={handlePdfFileChange}
                    className="hidden"
                  />
                  <div
                    onClick={() => pdfInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`
                      relative flex flex-col items-center justify-center gap-2 py-8 px-4
                      rounded-xl border-2 border-dashed cursor-pointer transition-all
                      ${dragging
                        ? 'border-accent bg-accent/10 scale-[1.02]'
                        : 'border-bg-tertiary hover:border-accent/40 hover:bg-accent/5'}
                    `}
                  >
                    {uploading ? (
                      <>
                        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                        <p className="text-text-secondary text-sm">Parsing PDF…</p>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl">📄</span>
                        <p className="text-text-secondary text-sm text-center">
                          Drag & drop a PDF here or <span className="text-accent font-medium">browse</span>
                        </p>
                        <p className="text-text-secondary/50 text-xs">.pdf files only</p>
                      </>
                    )}
                  </div>

                  {/* Parsed questions preview */}
                  {pdfQuestions.length > 0 && (
                    <>
                      <p className="text-text-secondary text-xs uppercase tracking-wider font-semibold">
                        {pdfQuestions.length} question{pdfQuestions.length > 1 ? 's' : ''} parsed
                      </p>
                      <QuestionPreview questions={pdfQuestions} onRemove={handleRemovePdfQuestion} />
                      <motion.button
                        onClick={confirmPdfQuestions}
                        disabled={uploading || questionsUploaded}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-2.5 rounded-xl bg-accent/15 text-accent font-semibold
                                   hover:bg-accent/25 transition-colors cursor-pointer
                                   disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                      >
                        {uploading ? 'Uploading…' : questionsUploaded ? 'Confirmed ✓' : '✓ Confirm Questions'}
                      </motion.button>
                    </>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="manual"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <ManualQuestionForm
                    onAddQuestion={handleAddManualQuestion}
                    questionNumber={manualQuestions.length + 1}
                  />

                  {manualQuestions.length > 0 && (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-px bg-bg-tertiary" />
                        <span className="text-text-secondary text-xs uppercase tracking-wider font-semibold">
                          {manualQuestions.length} added
                        </span>
                        <div className="flex-1 h-px bg-bg-tertiary" />
                      </div>

                      <QuestionPreview
                        questions={manualQuestions}
                        onRemove={handleRemoveManualQuestion}
                      />

                      <motion.button
                        onClick={confirmManualQuestions}
                        disabled={uploading || questionsUploaded}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-2.5 rounded-xl bg-accent/15 text-accent font-semibold
                                   hover:bg-accent/25 transition-colors cursor-pointer
                                   disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                      >
                        {uploading ? 'Uploading…' : questionsUploaded ? 'Confirmed ✓' : '✓ Confirm Questions'}
                      </motion.button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Players */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Players</h2>
              <span className="text-text-secondary text-sm font-mono">
                {players.length} joined
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto">
              <PlayerList players={players} />
            </div>

            {players.length < MIN_PLAYERS && (
              <p className="text-text-secondary text-xs text-center">
                Need at least {MIN_PLAYERS} players to start
              </p>
            )}
          </motion.div>
        </div>

        {/* Start button */}
        <motion.button
          onClick={handleStartGame}
          disabled={!canStart}
          whileHover={canStart ? { scale: 1.02 } : {}}
          whileTap={canStart ? { scale: 0.98 } : {}}
          className={`
            w-full py-4 rounded-xl font-bold text-lg transition-all min-h-[56px] cursor-pointer
            ${canStart
              ? 'bg-gradient-to-r from-accent to-cyan-400 text-bg-primary glow-accent-strong hover:brightness-110'
              : 'bg-bg-tertiary text-text-secondary cursor-not-allowed opacity-50'}
          `}
        >
          {canStart ? '🚀 Start Game' : `Waiting for players & questions…`}
        </motion.button>
      </motion.div>
    </div>
  )
}
