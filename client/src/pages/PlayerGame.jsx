import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useQuiz } from '../context/QuizContext'
import { SCREENS, WS_EVENTS } from '../utils/constants'
import { getOptionLabel, formatScore, getOrdinal } from '../utils/helpers'
import QuestionCard from '../components/QuestionCard'
import TimerBar from '../components/TimerBar'
import AnswerButton from '../components/AnswerButton'
import Scoreboard from '../components/Scoreboard'

export default function PlayerGame() {
  const {
    roomCode,
    gameState,
    setGameState,
    sendMessage,
    setCurrentScreen,
    socket,
  } = useQuiz()

  const { currentQuestion, myAnswer, answerAcked, answerCount, questionResult, players } = gameState
  const [timerExpired, setTimerExpired] = useState(false)
  const [nextCountdown, setNextCountdown] = useState(0)

  // Navigate to leaderboard when game ends
  useEffect(() => {
    if (gameState.status === 'ended') {
      setCurrentScreen(SCREENS.LEADERBOARD)
    }
  }, [gameState.status, setCurrentScreen])

  // Reset timer on new question
  useEffect(() => {
    setTimerExpired(false)
    setNextCountdown(0)
  }, [currentQuestion?.questionIndex])

  // Countdown to next question when results arrive
  useEffect(() => {
    if (!questionResult?.nextQuestionIn) return

    const totalSec = Math.ceil(questionResult.nextQuestionIn / 1000)
    setNextCountdown(totalSec)

    const interval = setInterval(() => {
      setNextCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [questionResult])

  const handleTimerExpire = useCallback(() => {
    setTimerExpired(true)
  }, [])

  function handleAnswer(optionText) {
    if (myAnswer != null || questionResult || timerExpired) return
    setGameState((prev) => ({ ...prev, myAnswer: optionText }))
    sendMessage(WS_EVENTS.GAME_ANSWER, {
      roomCode,
      answer: optionText,
    })
  }

  if (!currentQuestion) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary text-lg">Get ready…</p>
        </motion.div>
      </div>
    )
  }

  const options = currentQuestion.options || []
  const correctText = questionResult?.correctOptionText
  const buttonsDisabled = myAnswer != null || timerExpired || !!questionResult

  function getOptionState(optionText) {
    if (!questionResult) {
      if (myAnswer === optionText) return 'selected'
      return 'default'
    }
    // After result — compare by option text, not letter
    if (optionText === correctText) return 'correct'
    if (myAnswer === optionText && optionText !== correctText) return 'wrong'
    return 'default'
  }

  // Points earned this round
  const myResult = questionResult?.playerResults?.find(
    (pr) => pr.playerId === socket?.id
  )
  const myResultNorm = myResult
    ? { ...myResult, correct: myResult.isCorrect ?? myResult.correct, points: myResult.pointsEarned ?? myResult.points }
    : null
  // Current rank
  const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0))
  const myRank = sortedPlayers.findIndex((p) => p.id === socket?.id) + 1

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 sm:p-6 max-w-7xl mx-auto w-full">
      {/* Main game area */}
      <div className="flex-1 space-y-6">
        {/* Timer — keeps running until results arrive */}
        {!questionResult && (
          <TimerBar
            timeLimit={currentQuestion.timeLimit || 15}
            serverStartTime={currentQuestion.startTime}
            onExpire={handleTimerExpire}
            isActive={!questionResult}
          />
        )}

        {/* Next question countdown during results phase */}
        {questionResult && nextCountdown > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-accent/15 text-accent text-sm font-semibold">
              Next question in {nextCountdown}s…
            </span>
          </motion.div>
        )}

        {/* Question */}
        <QuestionCard
          question={currentQuestion.question}
          questionIndex={currentQuestion.questionIndex ?? 0}
          totalQuestions={currentQuestion.totalQuestions ?? 0}
        />

        {/* Answer locked banner */}
        <AnimatePresence>
        {myAnswer != null && !questionResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass rounded-xl p-3 text-center text-accent font-semibold text-sm">
                {answerAcked ? '✓' : '⏳'} Answer locked in — waiting for others…
                {answerCount.total > 0 && (
                  <span className="ml-2 text-text-secondary font-normal">
                    ({answerCount.answered}/{answerCount.total} answered)
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Timer expired banner */}
        <AnimatePresence>
          {timerExpired && myAnswer == null && !questionResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass rounded-xl p-3 text-center text-danger font-semibold text-sm">
                ⏰ Time's up! No answer submitted.
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, i) => (
            <AnswerButton
              key={i}
              label={getOptionLabel(i)}
              text={opt}
              onClick={() => handleAnswer(opt)}
              disabled={buttonsDisabled}
              state={getOptionState(opt)}
            />
          ))}
        </div>

        {/* Round result — shown when results arrive */}
        <AnimatePresence>
          {questionResult && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass rounded-xl p-5 space-y-3"
            >
              {myResultNorm ? (
                <div className="text-center space-y-2">
                  <p className={`text-xl font-bold ${myResultNorm.correct ? 'text-success' : 'text-danger'}`}>
                    {myResultNorm.correct ? '🎉 Correct!' : '❌ Wrong!'}
                  </p>
                  {myResultNorm.correct && (
                    <p className="text-accent font-semibold">
                      +{formatScore(myResultNorm.points)} points
                    </p>
                  )}
                  {myRank > 0 && (
                    <p className="text-text-secondary text-sm">
                      You're in {getOrdinal(myRank)} place
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-center text-text-secondary">
                  Waiting for next question…
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scoreboard sidebar */}
      <div className="lg:w-72 xl:w-80 flex-shrink-0">
        <div className="lg:sticky lg:top-6">
          <Scoreboard players={players} highlightId={socket?.id} />
        </div>
      </div>
    </div>
  )
}
