import { motion } from 'motion/react'

const stateStyles = {
  default: 'bg-bg-tertiary hover:bg-bg-tertiary/80 border-transparent',
  selected: 'bg-accent/20 border-accent text-accent',
  correct: 'bg-success/20 border-success text-success',
  wrong: 'bg-danger/20 border-danger text-danger',
}

const stateGlow = {
  default: 'none',
  selected: '0 0 20px rgba(34,211,238,0.2)',
  correct: '0 0 20px rgba(74,222,128,0.25)',
  wrong: '0 0 20px rgba(248,113,113,0.25)',
}

export default function AnswerButton({ label, text, onClick, disabled = false, state = 'default' }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.03 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      className={`
        w-full flex items-center gap-4 p-4 sm:p-5 rounded-xl
        border text-left transition-colors
        min-h-[56px] cursor-pointer
        disabled:opacity-40 disabled:cursor-not-allowed
        ${stateStyles[state] || stateStyles.default}
      `}
      style={{ boxShadow: stateGlow[state] || 'none' }}
    >
      <span
        className={`
          flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
          font-bold text-lg font-mono
          ${state === 'default'
            ? 'bg-bg-primary/50 text-text-secondary'
            : state === 'correct'
              ? 'bg-success/30 text-success'
              : state === 'wrong'
                ? 'bg-danger/30 text-danger'
                : 'bg-accent/30 text-accent'}
        `}
      >
        {label}
      </span>
      <span className="text-base sm:text-lg font-medium text-text-primary">
        {text}
      </span>

      {/* Feedback icons */}
      {state === 'correct' && (
        <span className="ml-auto text-success text-xl">✓</span>
      )}
      {state === 'wrong' && (
        <span className="ml-auto text-danger text-xl">✗</span>
      )}
    </motion.button>
  )
}
