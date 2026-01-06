import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'
import { useLocalMedia } from './useLocalMedia'
import { useVideoChatModal } from './useVideoChatModal'
import { useChatMockStore } from '@/features/chat/store/chatMock'

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function VideoChatModal({
  open,
  kind,
  targetName,
  onClose,
}: {
  open: boolean
  kind: 'voice' | 'video'
  targetName: string
  onClose: () => void
}) {
  const wantVideo = kind === 'video'

  const { status: callStatus, startedAt, connect, end, sessionId, close } = useVideoChatModal()
  const updateCallBySession = useChatMockStore((s) => s.updateCallBySession)

  const {
    status: mediaStatus,
    error,
    stream,
    audioEnabled,
    videoEnabled,
    request,
    stop,
    setAudioEnabled,
    setVideoEnabled,
  } = useLocalMedia({ wantAudio: true, wantVideo })

  const localVideoRef = useRef<HTMLVideoElement | null>(null)

  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!open || callStatus !== 'connected' || !startedAt) return
    const id = window.setInterval(() => setTick((t) => t + 1), 1000)
    return () => window.clearInterval(id)
  }, [open, callStatus, startedAt])

  const duration = useMemo(() => {
    if (!startedAt || callStatus !== 'connected') return 0
    return Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, callStatus, tick])

  // sync status to message payload (avoid sync when idle)
  useEffect(() => {
    if (!sessionId) return
    if (callStatus === 'idle') return
    const mapped =
      callStatus === 'ringing'
        ? 'ringing'
        : callStatus === 'connected'
          ? 'connected'
          : callStatus === 'ended'
            ? 'ended'
            : undefined
    if (!mapped) return
    updateCallBySession(sessionId, { status: mapped })
  }, [callStatus, sessionId, updateCallBySession])

  // write duration back while connected
  useEffect(() => {
    if (!sessionId) return
    if (callStatus !== 'connected') return
    updateCallBySession(sessionId, { durationSec: duration })
  }, [duration, callStatus, sessionId, updateCallBySession])

  // Esc to close => treat as hangup
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (callStatus === 'ringing' || callStatus === 'connected') {
          end()
        }
        // ensure ended is flushed
        if (sessionId) updateCallBySession(sessionId, { status: 'ended', durationSec: duration })
        close()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, callStatus, end, close, sessionId, updateCallBySession, duration])

  // When opened, request permissions and attach stream
  useEffect(() => {
    if (!open) return
    ;(async () => {
      const s = await request()
      if (!s) return
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = s
      }
    })()
  }, [open, request])

  // When closed, stop tracks
  useEffect(() => {
    if (open) return
    stop()
  }, [open, stop])

  // keep srcObject in sync
  useEffect(() => {
    if (!localVideoRef.current) return
    localVideoRef.current.srcObject = stream
  }, [stream])

  if (!open) return null

  const headerTitle = kind === 'video' ? '🎥 视频通话' : '📞 语音通话'

  const statusText = (() => {
    if (callStatus === 'ringing') return '呼叫中…'
    if (callStatus === 'connected') return `通话中 ${formatDuration(duration)}`
    if (callStatus === 'ended') return '已结束'
    return ''
  })()

  const canConnect = callStatus === 'ringing'
  const canHangup = callStatus === 'ringing' || callStatus === 'connected'

  const hangupAndClose = () => {
    if (canHangup) end()
    if (sessionId) updateCallBySession(sessionId, { status: 'ended', durationSec: duration })
    close()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={hangupAndClose} />

      <div
        className={cn(
          'relative w-[400px] rounded-2xl border border-white/20 bg-slate-900/90 p-4 text-white shadow-xl backdrop-blur',
        )}
      >
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">{headerTitle}</div>
          <button
            className="rounded-md px-2 py-1 text-xs text-white/80 hover:bg-white/10"
            onClick={hangupAndClose}
          >
            关闭
          </button>
        </div>

        <div className="mt-2 text-xs text-white/70">{statusText}</div>

        <div className="mt-3 rounded-xl bg-white/5 p-3">
          <div className="text-sm">目标：{targetName}</div>
          <div className="mt-1 text-xs text-white/70">
            当前阶段：本地采集 + 通话状态机（mock）。下一步再接 WebRTC 互联与信令。
          </div>
        </div>

        <div className="mt-3">
          {kind === 'video' ? (
            <div className="overflow-hidden rounded-xl bg-black">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="h-[220px] w-full object-cover"
              />
            </div>
          ) : (
            <div className="rounded-xl bg-white/5 p-3 text-sm">
              {mediaStatus === 'ready' ? '麦克风已开启（本地采集中）' : '正在请求麦克风权限…'}
            </div>
          )}

          {mediaStatus === 'error' && (
            <div className="mt-2 rounded-lg bg-red-500/20 px-3 py-2 text-xs text-red-100">
              无法获取相机/麦克风权限：{error}
            </div>
          )}

          {mediaStatus === 'requesting' && (
            <div className="mt-2 text-xs text-white/70">正在请求设备权限…</div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            className="rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/15 disabled:opacity-40"
            onClick={() => setAudioEnabled(!audioEnabled)}
            disabled={mediaStatus !== 'ready'}
          >
            {audioEnabled ? '静音' : '取消静音'}
          </button>

          {canConnect ? (
            <button
              className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold hover:bg-emerald-600"
              onClick={connect}
            >
              接通（mock）
            </button>
          ) : (
            <div className="w-[120px]" />
          )}

          <button
            className="rounded-full bg-red-500 px-5 py-2 text-sm font-semibold hover:bg-red-600 disabled:opacity-40"
            onClick={hangupAndClose}
            disabled={!canHangup}
          >
            挂断
          </button>

          {kind === 'video' ? (
            <button
              className="rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/15 disabled:opacity-40"
              onClick={() => setVideoEnabled(!videoEnabled)}
              disabled={mediaStatus !== 'ready'}
            >
              {videoEnabled ? '关摄像头' : '开摄像头'}
            </button>
          ) : (
            <div className="w-[104px]" />
          )}
        </div>
      </div>
    </div>
  )
}
