import { useEffect, useState, useRef, useCallback } from 'react'

export default function TimerBar({ timeLimit, serverStartTime, onExpire, isActive = true }) {
  // Calculate remaining time synced to server clock
  const getServerRemaining = useCallback(() => {
    if (!serverStartTime) return timeLimit
    const elapsed = (Date.now() - serverStartTime) / 1000
    return Math.max(0, timeLimit - elapsed)
  }, [timeLimit, serverStartTime])

  const [remaining, setRemaining] = useState(() => getServerRemaining())
  const intervalRef = useRef(null)
  const hasExpiredRef = useRef(false)

  // Reset when a new question arrives (serverStartTime changes)
  useEffect(() => {
    setRemaining(getServerRemaining())
    hasExpiredRef.current = false
  }, [timeLimit, serverStartTime, getServerRemaining])

  useEffect(() => {
    if (!isActive || !timeLimit) return

    // Use a fast interval (100ms) for smooth countdown synced to server
    intervalRef.current = setInterval(() => {
      const now = getServerRemaining()
      setRemaining(now)

      if (now <= 0) {
        clearInterval(intervalRef.current)
        if (!hasExpiredRef.current) {
          hasExpiredRef.current = true
          setTimeout(() => onExpire?.(), 0)
        }
      }
    }, 100)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isActive, timeLimit, serverStartTime, onExpire, getServerRemaining])

  const pct = timeLimit > 0 ? (remaining / timeLimit) * 100 : 0
  const isDanger = remaining <= 5

  return (
    <div className="w-full space-y-1">
      <div className="w-full h-3 rounded-full bg-bg-tertiary/50 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-100 ease-linear"
          style={{
            width: `${pct}%`,
            backgroundColor: isDanger ? 'var(--color-danger)' : 'var(--color-accent)',
            boxShadow: isDanger
              ? '0 0 12px rgba(248,113,113,0.5)'
              : '0 0 12px rgba(34,211,238,0.4)',
          }}
        />
      </div>
      <p className={`text-xs font-mono font-bold text-right ${isDanger ? 'text-danger' : 'text-text-secondary'}`}>
        {Math.ceil(remaining)}s
      </p>
    </div>
  )
}
