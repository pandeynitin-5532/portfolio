import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

export default function SmoothScroll() {
  const reducedMotion = usePrefersReducedMotion()
  const { pathname, hash } = useLocation()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (reducedMotion) return

    const lenis = new Lenis({
      anchors: { offset: -96 },
      autoRaf: true,
      respectReducedMotion: true,
      smoothKeyboard: true,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    return () => {
      lenisRef.current = null
      lenis.destroy()
    }
  }, [reducedMotion])

  useEffect(() => {
    if (pathname !== '/' || !hash) return

    const target = document.getElementById(hash.slice(1))
    if (!target) return

    const frame = window.requestAnimationFrame(() => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -96 })
      } else {
        target.scrollIntoView({ behavior: 'auto' })
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [hash, pathname])

  return null
}
