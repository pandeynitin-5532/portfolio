import { useEffect, useRef, useState } from 'react'
import { portfolioData } from '../constants'

interface IntroRevealProps {
  onComplete: () => void
}

export default function IntroReveal({ onComplete }: IntroRevealProps) {
  const skipButtonRef = useRef<HTMLButtonElement>(null)
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)
  const nameParts = portfolioData.name.split(' ')

  const dismiss = () => {
    setExiting(true)
    window.setTimeout(onComplete, 320)
  }

  useEffect(() => {
    const startedAt = performance.now()
    const duration = 1050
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
    const exitTimer = window.setTimeout(() => setExiting(true), 1120)
    const doneTimer = window.setTimeout(onComplete, 1440)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss()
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
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onComplete])

  return (
    <section
      className={`intro-reveal${exiting ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-reveal-title"
    >
      <h1 className="sr-only" id="intro-reveal-title">
        {portfolioData.name}
      </h1>
      <div className="intro-reveal__name" aria-hidden="true">
        {nameParts.map((part, partIndex) => (
          <span className="intro-reveal__word" key={part}>
            {Array.from(part).map((letter, letterIndex) => (
              <span
                className="intro-reveal__letter"
                key={`${letter}-${letterIndex}`}
                style={{ animationDelay: `${(partIndex * 6 + letterIndex) * 28}ms` }}
              >
                {letter}
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="intro-reveal__status" aria-hidden="true">
        <span>{portfolioData.introReveal.editionLabel}</span>
        <strong>{String(progress).padStart(2, '0')}%</strong>
        <span className="intro-reveal__track">
          <span style={{ width: `${progress}%` }} />
        </span>
      </div>
      <button
        className="intro-reveal__skip"
        type="button"
        ref={skipButtonRef}
        onClick={dismiss}
      >
        {portfolioData.introReveal.skipLabel}
      </button>
    </section>
  )
}
