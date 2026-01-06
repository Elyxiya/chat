import { useEffect, useMemo, useRef } from 'react'
import MessageItem from './MessageItem'
import { useChatMockStore } from '@/features/chat/store/chatMock'
import { useAutoScroll } from '@/features/chat/hooks/useAutoScroll'
import { Button } from '@/features/chat/components/primitives/Button'

export default function MessageList() {
  const { currentUserId, messages, usersById, activeMsgId, setActiveMsgId } = useChatMockStore()

  const containerRef = useRef<HTMLDivElement | null>(null)

  // A cheap key for auto-scroll dependency
  const lastMsgId = messages.length ? messages[messages.length - 1].id : 'empty'

  const { isPinnedToBottom, scrollToBottom } = useAutoScroll(containerRef, [messages.length, lastMsgId])

  const showJump = useMemo(
    () => messages.length > 0 && !isPinnedToBottom,
    [messages.length, isPinnedToBottom],
  )

  // ensure initial scroll
  useEffect(() => {
    scrollToBottom()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // scroll to active message id
  useEffect(() => {
    const el = containerRef.current
    if (!el || !activeMsgId) return

    const target = el.querySelector(`[data-msg-id="${activeMsgId}"]`) as HTMLElement | null
    if (target) {
      target.scrollIntoView({ block: 'center', behavior: 'smooth' })
      // clear highlight after a moment
      window.setTimeout(() => setActiveMsgId(null), 1500)
    }
  }, [activeMsgId, setActiveMsgId])

  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="rounded-lg border border-dashed border-gray-300 px-6 py-8 text-center">
          <div className="text-sm font-medium text-gray-700">暂无消息</div>
          <div className="mt-1 text-xs text-gray-500">发送第一条消息开始聊天</div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      <div ref={containerRef} className="h-full overflow-auto">
        <div className="mx-auto w-full max-w-4xl space-y-4 px-1">
          {messages.map((m) => (
            <MessageItem
              key={m.id}
              message={m}
              isCurrentUser={m.fromId === currentUserId}
              sender={usersById[m.fromId]}
              isActive={activeMsgId === m.id}
            />
          ))}
        </div>
      </div>

      {showJump && (
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center">
          <Button
            className="pointer-events-auto shadow"
            variant="secondary"
            size="sm"
            onClick={scrollToBottom}
          >
            回到底部
          </Button>
        </div>
      )}
    </div>
  )
}
