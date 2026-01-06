import { RefObject, useEffect, useRef, useState } from 'react'

/**
 * Auto scroll to bottom when items change, but only if user is already near bottom.
 */
export function useAutoScroll<T extends HTMLElement>(
  containerRef: RefObject<T>,
  deps: unknown[],
  options?: {
    /** px from bottom considered "near" */
    bottomThreshold?: number
  },
) {
  const bottomThreshold = options?.bottomThreshold ?? 120

  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true)
  const rafRef = useRef<number | null>(null)

  // Track whether user is near bottom
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onScroll = () => {
      const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      setIsPinnedToBottom(distanceToBottom <= bottomThreshold)
    }

    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [containerRef, bottomThreshold])

  // When deps change, scroll if pinned
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (!isPinnedToBottom) return

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight
    })

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPinnedToBottom, containerRef, ...deps])

  return {
    isPinnedToBottom,
    scrollToBottom: () => {
      const el = containerRef.current
      if (!el) return
      el.scrollTop = el.scrollHeight
    },
  }
}






