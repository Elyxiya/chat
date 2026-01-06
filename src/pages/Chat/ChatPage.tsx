import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import MessageList from '@/features/chat/components/MessageList/MessageList'
import MessageComposer from '@/features/chat/components/MessageComposer/MessageComposer'
import { useAuthStore } from '@/store/auth'
import VideoChatModal from '@/features/chat/components/VideoChat/VideoChatModal'
import { useVideoChatModal } from '@/features/chat/components/VideoChat/useVideoChatModal'
import { useChatMockStore } from '@/features/chat/store/chatMock'
import ImagePreviewModal from '@/features/chat/components/Lightbox/ImagePreviewModal'
import { useImagePreview } from '@/features/chat/components/Lightbox/useImagePreview'

export default function ChatPage() {
  const navigate = useNavigate()
  const { token, logout } = useAuthStore()
  const resetChat = useChatMockStore((s) => s.reset)

  const { open, kind, targetName, close } = useVideoChatModal()

  const isAuthed = Boolean(token)

  const { open: imgOpen, src, alt, close: closeImg } = useImagePreview()

  // Cleanup on unmount: release objectURLs and reset ephemeral chat state
  useEffect(() => {
    return () => {
      resetChat()
    }
  }, [resetChat])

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
                  close()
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

      <VideoChatModal open={open} kind={kind} targetName={targetName} onClose={close} />

      {imgOpen && src && (
        <ImagePreviewModal open={imgOpen} src={src} alt={alt} onClose={closeImg} />
      )}
    </div>
  )
}
