import { useEffect, useRef } from 'react'
import { portfolioLayout } from '../constants'

interface IntroRevealProps {
  onComplete: () => void
}

const sketchStrokes = [
  'M30 158 L30 42 L110 158 L110 42',
  'M143 42 L168 42 M155 42 L155 158 M143 158 L168 158',
  'M186 42 L270 42 M228 43 L228 158',
  'M300 42 L325 42 M312 42 L312 158 M300 158 L325 158',
  'M345 158 L345 42 L428 158 L428 42',
  'M465 158 L465 42 L520 42 Q555 42 555 76 Q555 110 520 110 L465 110',
  'M585 158 L628 42 L672 158 M601 115 L657 115',
  'M705 158 L705 42 L789 158 L789 42',
  'M820 158 L820 42 L859 42 Q910 42 910 100 Q910 158 859 158 Z',
  'M940 42 L1025 42 M940 42 L940 158 L1025 158 M940 100 L1012 100',
  'M1055 42 L1097 96 L1138 42 M1097 96 L1097 158',
]

export default function IntroReveal({ onComplete }: IntroRevealProps) {
  const skipButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1400)
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipButtonRef.current?.focus()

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
        {portfolioLayout.introReveal.accessibleTitle}
      </h1>
      <svg
        className="intro-reveal__sketch"
        viewBox="0 0 1165 200"
        role="img"
        aria-labelledby="intro-sketch-title"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id="intro-sketch-title">{portfolioLayout.introReveal.accessibleTitle}</title>
        {sketchStrokes.map((stroke, index) => (
          <path
            className="intro-reveal__stroke"
            d={stroke}
            key={stroke}
            pathLength={1}
            style={{ animationDelay: `${index * 0.065}s` }}
          />
        ))}
      </svg>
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
