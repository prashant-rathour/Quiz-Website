import { motion, AnimatePresence } from 'motion/react'

const LABELS = ['A', 'B', 'C', 'D']

export default function QuestionPreview({ questions, onRemove }) {
  if (!questions.length) {
    return (
      <div className="py-8 text-center">
        <p className="text-text-secondary/60 text-sm">No questions added yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
      <AnimatePresence mode="popLayout">
        {questions.map((q, i) => (
          <motion.div
            key={`${i}-${q.question}`}
            layout
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -20 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-3 bg-bg-primary/50 border border-bg-tertiary rounded-xl px-3.5 py-2.5 group"
          >
            {/* Number */}
            <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-accent/15 text-accent text-xs font-bold font-mono flex items-center justify-center">
              {i + 1}
            </span>

            {/* Question text (truncated) */}
            <p className="flex-1 text-sm text-text-primary truncate min-w-0">
              {q.question}
            </p>

            {/* Correct answer badge */}
            <span className="flex-shrink-0 px-2 py-0.5 rounded-md bg-success/15 text-success text-xs font-semibold font-mono">
              {LABELS[q.answer ?? q.correctAnswer] ?? '?'}
            </span>

            {/* Time badge */}
            <span className="flex-shrink-0 px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
              {q.timeLimit}s
            </span>

            {/* Remove button */}
            {onRemove && (
              <motion.button
                onClick={() => onRemove(i)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center
                           text-text-secondary hover:text-danger hover:bg-danger/15
                           opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                title="Remove question"
              >
                ✕
              </motion.button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
