import { type MouseEvent, type ReactNode, useRef } from 'react'

interface MagneticProjectCardProps {
  children: ReactNode
  className?: string
  reducedMotion: boolean
}

export default function MagneticProjectCard({
  children,
  className = '',
  reducedMotion,
}: MagneticProjectCardProps) {
  const ref = useRef<HTMLElement>(null)

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current
    if (!el || reducedMotion) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const px = x / rect.width
    const py = y / rect.height

    const rotateY = (px - 0.5) * 9
    const rotateX = (0.5 - py) * 7

    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
    el.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`)
    el.style.setProperty('--spot-opacity', '1')
  }

  const handleMouseLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--spot-opacity', '0')
  }

  return (
    <article
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </article>
  )
}
