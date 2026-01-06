import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import MessageList from '@/features/chat/components/MessageList/MessageList'
import MessageComposer from '@/features/chat/components/MessageComposer/MessageComposer'
import { useAuthStore } from '@/store/auth'
import VideoChatModal from '@/features/chat/components/VideoChat/VideoChatModal'
import CallMiniWidget from '@/features/chat/components/VideoChat/CallMiniWidget'
import { useVideoChatModal } from '@/features/chat/components/VideoChat/useVideoChatModal'
import { useChatMockStore } from '@/features/chat/store/chatMock'
import ImagePreviewModal from '@/features/chat/components/Lightbox/ImagePreviewModal'
import { useImagePreview } from '@/features/chat/components/Lightbox/useImagePreview'
import CallDetailModal from '@/features/chat/components/VideoChat/CallDetailModal'
import { useCallDetailModal } from '@/features/chat/components/VideoChat/useCallDetailModal'
import ToastViewport from '@/features/ui/toast/ToastViewport'
import { useToastStore } from '@/features/ui/toast/useToast'

export default function ChatPage() {
  const navigate = useNavigate()
  const token = useAuthStore((s) => s.token)
  const logout = useAuthStore((s) => s.logout)
  const resetChat = useChatMockStore((s) => s.reset)

  // Select primitives individually to prevent infinite loops
  const callOpen = useVideoChatModal((s) => s.open)
  const callKind = useVideoChatModal((s) => s.kind)
  const callTargetName = useVideoChatModal((s) => s.targetName)
  const callMinimized = useVideoChatModal((s) => s.minimized)
  const callStatus = useVideoChatModal((s) => s.status)
  const closeVideo = useVideoChatModal((s) => s.close)

  const isAuthed = Boolean(token)

  const imgOpen = useImagePreview((s) => s.open)
  const imgSrc = useImagePreview((s) => s.src)
  const imgAlt = useImagePreview((s) => s.alt)
  const closeImg = useImagePreview((s) => s.close)

  const callDetailOpen = useCallDetailModal((s) => s.open)
  const callDetailKind = useCallDetailModal((s) => s.kind)
  const callDetailTarget = useCallDetailModal((s) => s.targetName)
  const callDetailStatus = useCallDetailModal((s) => s.status)
  const callDetailDuration = useCallDetailModal((s) => s.durationSec)
  const closeCallDetail = useCallDetailModal((s) => s.close)

  const clearToasts = useToastStore((s) => s.clear)

  const closeAllOverlays = () => {
    closeVideo()
    closeImg()
    closeCallDetail()
  }

  // Cleanup on unmount: close overlays + release objectURLs + reset ephemeral chat state
  useEffect(() => {
    return () => {
      closeAllOverlays()
      clearToasts()
      resetChat()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetChat, clearToasts])

  return (
    <div className="h-full w-full bg-gray-50">
      <div className="mx-auto flex h-full max-w-5xl flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur">
          <div className="text-sm font-semibold text-gray-900">Mini-Chat</div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-gray-500 sm:inline">token: {token ?? 'null'}</span>

            {!isAuthed && (
              <button
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
                onClick={() => navigate('/login')}
              >
                去登录
              </button>
            )}

            {isAuthed && (
              <button
                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-black"
                onClick={() => {
                  closeAllOverlays()
                  clearToasts()
                  resetChat()
                  logout()
                  navigate('/login')
                }}
              >
                Logout
              </button>
            )}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
          <div className="h-full rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex h-full flex-col">
              <div className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
                <MessageList />
              </div>
              <div className="border-t border-gray-200 p-3 sm:p-4">
                <MessageComposer />
              </div>
            </div>
          </div>
        </main>
      </div>

      <VideoChatModal open={callOpen} kind={callKind} targetName={callTargetName} onClose={closeVideo} />

      {callOpen && callMinimized && (callStatus === 'ringing' || callStatus === 'connected') && (
        <CallMiniWidget />
      )}

      {imgOpen && imgSrc && (
        <ImagePreviewModal open={imgOpen} src={imgSrc} alt={imgAlt} onClose={closeImg} />
      )}

      <CallDetailModal
        open={callDetailOpen}
        kind={callDetailKind}
        targetName={callDetailTarget}
        status={callDetailStatus}
        durationSec={callDetailDuration}
        onClose={closeCallDetail}
      />

      <ToastViewport />
    </div>
  )
}
