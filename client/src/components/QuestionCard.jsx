import { motion } from 'motion/react'

export default function QuestionCard({ question, questionIndex, totalQuestions }) {
  return (
    <motion.div
      key={questionIndex}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="glass rounded-2xl p-6 sm:p-8 glow-accent"
    >
      <div className="flex items-center gap-3 mb-4">
        <span className="px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-semibold tracking-wider uppercase font-mono">
          Question {questionIndex + 1} of {totalQuestions}
        </span>
      </div>

      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-snug text-text-primary">
        {question}
      </h2>
    </motion.div>
  )
}
