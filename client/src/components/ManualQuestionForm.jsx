import { useState } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'

const TIME_OPTIONS = [10, 15, 20, 30, 45, 60]
const OPTION_LABELS = ['A', 'B', 'C', 'D']

const inputClass =
  'w-full bg-bg-primary/60 border border-bg-tertiary text-text-primary rounded-xl px-4 py-3 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text-secondary/40 text-sm'

export default function ManualQuestionForm({ onAddQuestion, questionNumber }) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctAnswer, setCorrectAnswer] = useState(null)
  const [timeLimit, setTimeLimit] = useState(15)
  const [errors, setErrors] = useState({})

  function updateOption(index, value) {
    setOptions((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function validate() {
    const e = {}
    if (!question.trim()) e.question = 'Question text is required'
    options.forEach((opt, i) => {
      if (!opt.trim()) e[`option${i}`] = `Option ${OPTION_LABELS[i]} is required`
    })
    if (correctAnswer === null) e.correctAnswer = 'Select the correct answer'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    if (!validate()) return

    onAddQuestion({
      question: question.trim(),
      options: options.map((o) => o.trim()),
      correctAnswer: options[correctAnswer].trim(),
      timeLimit,
    })

    // Reset form
    setQuestion('')
    setOptions(['', '', '', ''])
    setCorrectAnswer(null)
    setTimeLimit(15)
    setErrors({})
    toast.success(`Question ${questionNumber} added!`)
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-5"
    >
      {/* Question text */}
      <div className="space-y-1.5">
        <label className="text-text-secondary uppercase tracking-wider text-sm font-semibold block">
          Question {questionNumber}
        </label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Enter your question..."
          rows={3}
          className={`${inputClass} resize-none ${errors.question ? 'border-danger/60' : ''}`}
        />
        {errors.question && (
          <p className="text-danger text-xs mt-1">{errors.question}</p>
        )}
      </div>

      {/* Options A-D */}
      <div className="space-y-1.5">
        <label className="text-text-secondary uppercase tracking-wider text-sm font-semibold block">
          Options
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {OPTION_LABELS.map((label, i) => (
            <div key={label} className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary font-mono text-sm font-semibold">
                {label}.
              </span>
              <input
                type="text"
                value={options[i]}
                onChange={(e) => updateOption(i, e.target.value)}
                placeholder={`Option ${label}`}
                className={`${inputClass} pl-10 ${errors[`option${i}`] ? 'border-danger/60' : ''}`}
              />
            </div>
          ))}
        </div>
        {OPTION_LABELS.some((_, i) => errors[`option${i}`]) && (
          <p className="text-danger text-xs mt-1">All four options are required</p>
        )}
      </div>

      {/* Correct Answer */}
      <div className="space-y-2">
        <label className="text-text-secondary uppercase tracking-wider text-sm font-semibold block">
          Correct Answer
        </label>
        <div className="flex gap-2">
          {OPTION_LABELS.map((label, i) => {
            const isSelected = correctAnswer === i
            return (
              <motion.button
                key={label}
                type="button"
                onClick={() => setCorrectAnswer(i)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  flex-1 py-2.5 rounded-xl font-bold font-mono text-sm transition-all cursor-pointer border
                  ${isSelected
                    ? 'bg-accent/20 text-accent border-accent/50'
                    : 'bg-bg-primary/40 text-text-secondary border-bg-tertiary hover:border-accent/30 hover:text-text-primary'}
                `}
                style={isSelected ? { boxShadow: '0 0 16px rgba(34,211,238,0.2)' } : {}}
              >
                {label}
              </motion.button>
            )
          })}
        </div>
        {errors.correctAnswer && (
          <p className="text-danger text-xs">{errors.correctAnswer}</p>
        )}
      </div>

      {/* Time Limit */}
      <div className="space-y-2">
        <label className="text-text-secondary uppercase tracking-wider text-sm font-semibold block">
          Time Limit
        </label>
        <div className="flex flex-wrap gap-2">
          {TIME_OPTIONS.map((t) => {
            const isActive = timeLimit === t
            return (
              <motion.button
                key={t}
                type="button"
                onClick={() => setTimeLimit(t)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border
                  ${isActive
                    ? 'bg-accent/15 text-accent border-accent/40'
                    : 'bg-bg-primary/40 text-text-secondary border-bg-tertiary hover:border-accent/30 hover:text-text-primary'}
                `}
              >
                {t}s
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Submit */}
      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-accent to-cyan-400 text-bg-primary
                   font-bold text-sm cursor-pointer hover:brightness-110 transition-all"
      >
        + Add Question
      </motion.button>
    </motion.form>
  )
}
