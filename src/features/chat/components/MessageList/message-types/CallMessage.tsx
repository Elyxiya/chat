import type { CallKind } from '@/features/chat/utils/messagePayload'

function formatDuration(sec?: number) {
  if (typeof sec !== 'number' || Number.isNaN(sec) || sec < 0) return ''
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function statusLabel(status?: 'ringing' | 'connected' | 'ended' | 'missed') {
  switch (status) {
    case 'ringing':
      return '呼叫中'
    case 'connected':
      return '通话中'
    case 'ended':
      return '已结束'
    case 'missed':
      return '未接通'
    default:
      return '未知'
  }
}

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

  const durText = formatDuration(durationSec)
  const sub = [durText ? `时长 ${durText}` : '', `状态 ${statusLabel(status)}`]
    .filter(Boolean)
    .join(' · ')

  const isLive = status === 'ringing' || status === 'connected'
  const actionLabel = isLive ? '打开通话窗口' : '查看详情'

  return (
    <div className="min-w-[220px]">
      <div className="text-sm font-semibold">
        {icon} {kindText}通话（{dirText}）
      </div>
      <div className="mt-1 text-xs opacity-80">{sub || '未接通/未知'}</div>
      <div className="mt-2">
        <button
          type="button"
          className={
            isLive
              ? 'rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30'
              : 'rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/15'
          }
          onClick={() => onOpen?.()}
        >
          {actionLabel}
        </button>
      </div>
    </div>
  )
}
