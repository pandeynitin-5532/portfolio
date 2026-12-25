import { useEffect, useRef, useState } from 'react'
import { portfolioLayout } from '../constants'

interface IntroRevealProps {
  onComplete: () => void
}

export default function IntroReveal({ onComplete }: IntroRevealProps) {
  const skipButtonRef = useRef<HTMLButtonElement>(null)
  const [progress, setProgress] = useState(0)
  const nameParts = portfolioLayout.name.split(' ')

  useEffect(() => {
    const startedAt = performance.now()
    const duration = 1180
    let frame = 0
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipButtonRef.current?.focus()

    const updateProgress = (now: number) => {
      setProgress(Math.min(100, Math.round(((now - startedAt) / duration) * 100)))
      if (now - startedAt < duration) frame = window.requestAnimationFrame(updateProgress)
    }

    frame = window.requestAnimationFrame(updateProgress)
    const timer = window.setTimeout(onComplete, 1350)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onComplete()
        return
      }

      if (event.key === 'Tab') {
        event.preventDefault()
        skipButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus()
      }
    }
  }, [onComplete])

  return (
    <section
      className="intro-reveal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-reveal-title"
    >
      <h1 className="intro-reveal__accessible-title" id="intro-reveal-title">
        {portfolioLayout.name}
      </h1>
      <div className="intro-reveal__name" aria-hidden="true">
        {nameParts.map((part, partIndex) => (
          <span className="intro-reveal__word" key={part}>
            {Array.from(part).map((letter, letterIndex) => (
              <span
                className="intro-reveal__letter"
                key={`${letter}-${letterIndex}`}
                style={{ animationDelay: `${(partIndex * 7 + letterIndex) * 28}ms` }}
              >
                {letter}
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="intro-reveal__status" aria-hidden="true">
        <span>Portfolio / 2026</span>
        <strong>{String(progress).padStart(2, '0')}%</strong>
        <span className="intro-reveal__track"><span style={{ width: `${progress}%` }} /></span>
      </div>
      <button
        className="intro-reveal__skip"
        type="button"
        ref={skipButtonRef}
        onClick={onComplete}
      >
        {portfolioLayout.introReveal.skipLabel}
      </button>
    </section>
  )
}
