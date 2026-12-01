import { useEffect, useRef, useState } from 'react'

// Animates a numeric value from its previous displayed value to the new
// one over ~500ms. Non-numeric values (like a faculty name) are returned
// unchanged, so this hook is safe to use for every KPI card.
export function useCountUp(value, duration = 500) {
  const [display, setDisplay] = useState(value)
  const fromRef = useRef(value)
  const frameRef = useRef(null)

  useEffect(() => {
    const isNumeric = typeof value === 'number'
    if (!isNumeric) {
      setDisplay(value)
      fromRef.current = value
      return undefined
    }

    const from = typeof fromRef.current === 'number' ? fromRef.current : 0
    const to = value
    const start = performance.now()

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) * (1 - progress)
      setDisplay(from + (to - from) * eased)
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = to
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return display
}
