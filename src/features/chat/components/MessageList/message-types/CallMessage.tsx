import type { CallKind } from '@/features/chat/utils/messagePayload'

export default function CallMessage({
  kind,
  direction,
  durationSec,
  status,
  onOpen,
}: {
  kind: CallKind
  direction: 'incoming' | 'outgoing'
  durationSec?: number
  status?: 'ringing' | 'connected' | 'ended' | 'missed'
  onOpen?: () => void
}) {
  const icon = kind === 'video' ? '🎥' : '📞'
  const kindText = kind === 'video' ? '视频' : '语音'
  const dirText = direction === 'incoming' ? '来电' : '呼出'

  const dur = typeof durationSec === 'number' ? `时长 ${durationSec}s` : ''
  const statusText = status ? `状态 ${status}` : ''
  const sub = [dur, statusText].filter(Boolean).join(' · ') || '未接通/未知'

  const canOpen = status === 'ringing' || status === 'connected'

  return (
    <div className="min-w-[220px]">
      <div className="text-sm font-semibold">
        {icon} {kindText}通话（{dirText}）
      </div>
      <div className="mt-1 text-xs opacity-80">{sub}</div>
      <div className="mt-2">
        <button
          type="button"
          className={
            canOpen
              ? 'rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30'
              : 'cursor-not-allowed rounded-md bg-white/10 px-2 py-1 text-xs opacity-70'
          }
          onClick={() => {
            if (!canOpen) return
            onOpen?.()
          }}
          disabled={!canOpen}
        >
          {canOpen ? '打开通话窗口' : '通话已结束'}
        </button>
      </div>
    </div>
  )
}
