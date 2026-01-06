import { useEffect } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'
import type { CallKind } from '@/features/chat/utils/messagePayload'

function formatDuration(sec?: number) {
  if (typeof sec !== 'number' || Number.isNaN(sec) || sec < 0) return '-'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function statusLabel(status: 'ringing' | 'connected' | 'ended' | 'missed') {
  switch (status) {
    case 'ringing':
      return '呼叫中'
    case 'connected':
      return '通话中'
    case 'ended':
      return '已结束'
    case 'missed':
      return '未接通'
  }
}

export default function CallDetailModal({
  open,
  kind,
  targetName,
  status,
  durationSec,
  onClose,
}: {
  open: boolean
  kind: CallKind
  targetName: string
  status: 'ringing' | 'connected' | 'ended' | 'missed'
  durationSec?: number
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const icon = kind === 'video' ? '🎥' : '📞'
  const kindText = kind === 'video' ? '视频通话' : '语音通话'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className={cn(
          'relative w-[380px] rounded-2xl border border-white/20 bg-slate-900/90 p-4 text-white shadow-xl backdrop-blur',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">{icon} {kindText}（详情）</div>
          <button
            className="rounded-md px-2 py-1 text-xs text-white/80 hover:bg-white/10"
            onClick={onClose}
          >
            关闭 (Esc)
          </button>
        </div>

        <div className="mt-3 rounded-xl bg-white/5 p-3">
          <div className="text-sm">目标：{targetName}</div>
          <div className="mt-2 text-sm">状态：{statusLabel(status)}</div>
          <div className="mt-1 text-sm">时长：{formatDuration(durationSec)}</div>
          <div className="mt-2 text-xs text-white/70">
            这是通话记录详情（只读）。后续对接后端后，可显示更多信息（通话ID、发起者、结束原因等）。
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            className="rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/15"
            onClick={onClose}
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  )
}

