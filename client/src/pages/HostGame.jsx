import { useEffect, useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useQuiz } from '../context/QuizContext'
import { SCREENS } from '../utils/constants'
import { getOptionLabel } from '../utils/helpers'
import QuestionCard from '../components/QuestionCard'
import TimerBar from '../components/TimerBar'
import AnswerButton from '../components/AnswerButton'
import Scoreboard from '../components/Scoreboard'

export default function HostGame() {
  const {
    gameState,
    setCurrentScreen,
  } = useQuiz()

  const { currentQuestion, questionResult, players, answerCount } = gameState
  const [timerExpired, setTimerExpired] = useState(false)
  const [nextCountdown, setNextCountdown] = useState(0)

  // Navigate to leaderboard when game ends
  useEffect(() => {
    if (gameState.status === 'ended') {
      setCurrentScreen(SCREENS.LEADERBOARD)
    }
  }, [gameState.status, setCurrentScreen])

  // Reset timer expired flag on new question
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

  if (!currentQuestion) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary text-lg">Waiting for first question…</p>
        </motion.div>
      </div>
    )
  }

  const options = currentQuestion.options || []
  const correctText = questionResult?.correctOptionText

  function getOptionState(optionText) {
    if (!questionResult) return 'default'
    if (optionText === correctText) return 'correct'
    return 'default'
  }

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 sm:p-6 max-w-7xl mx-auto w-full">
      {/* Main content */}
      <div className="flex-1 space-y-6">
        {/* Timer — visible until results arrive */}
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

        {/* Live answer count (Kahoot-style) */}
        {!questionResult && answerCount.total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-4 text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="text-3xl font-extrabold text-accent font-mono">
                {answerCount.answered}
                <span className="text-text-secondary text-lg font-semibold"> / {answerCount.total}</span>
              </div>
            </div>
            <p className="text-text-secondary text-sm mt-1">answers in</p>
          </motion.div>
        )}

        {/* Options (host view — non-interactive) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, i) => (
            <AnswerButton
              key={i}
              label={getOptionLabel(i)}
              text={opt}
              onClick={() => {}}
              disabled
              state={getOptionState(opt)}
            />
          ))}
        </div>

        {/* Question result info */}
        <AnimatePresence>
          {questionResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass rounded-xl p-4 text-center space-y-3"
            >
              <p className="text-success font-semibold">
                ✓ Correct answer: {correctText}
              </p>
              {questionResult.playerResults && (
                <div className="flex flex-wrap justify-center gap-2 text-sm">
                  {questionResult.playerResults.map((pr) => (
                    <span
                      key={pr.playerId || pr.name}
                      className={`px-3 py-1 rounded-full ${
                        (pr.isCorrect ?? pr.correct)
                          ? 'bg-success/15 text-success'
                          : 'bg-danger/15 text-danger'
                      }`}
                    >
                      {pr.name}: {(pr.isCorrect ?? pr.correct) ? `+${pr.pointsEarned ?? pr.points}` : '✗'}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scoreboard sidebar */}
      <div className="lg:w-72 xl:w-80 flex-shrink-0">
        <div className="lg:sticky lg:top-6">
          <Scoreboard players={players} />
        </div>
      </div>
    </div>
  )
}
