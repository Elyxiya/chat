import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'
import { useVideoChatModal } from './useVideoChatModal'

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function CallMiniWidget() {
  const kind = useVideoChatModal((s) => s.kind)
  const status = useVideoChatModal((s) => s.status)
  const targetName = useVideoChatModal((s) => s.targetName)
  const restore = useVideoChatModal((s) => s.restore)
  const startedAt = useVideoChatModal((s) => s.startedAt)

  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (status !== 'connected' || !startedAt) return
    const id = window.setInterval(() => setTick((t) => t + 1), 1000)
    return () => window.clearInterval(id)
  }, [status, startedAt])

  const durationSec = useMemo(() => {
    if (status !== 'connected' || !startedAt) return 0
    return Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, status, tick])

  const title = useMemo(() => {
    const icon = kind === 'video' ? '🎥' : '📞'
    const statusText =
      status === 'ringing'
        ? '呼叫中…'
        : status === 'connected'
          ? formatDuration(durationSec)
          : '已结束'
    return `${icon} ${targetName} · ${statusText}`
  }, [kind, status, targetName, durationSec])

  return (
    <button
      type="button"
      className={cn(
        'fixed bottom-5 right-5 z-50 rounded-full border border-gray-200 bg-white/90 px-4 py-2 text-sm shadow-lg backdrop-blur',
        'hover:bg-white',
      )}
      onClick={restore}
      title="点击恢复通话窗口"
    >
      {title}
    </button>
  )
}
