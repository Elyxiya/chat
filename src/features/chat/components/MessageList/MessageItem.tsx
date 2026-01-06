import { useMemo, useState } from 'react'
import type { Message, User } from '@/features/chat/types'
import { Avatar } from '../primitives/Avatar'
import { Button } from '../primitives/Button'
import { Icon } from '../primitives/Icon'
import { Tooltip } from '../primitives/Tooltip'
import MessageContent from './MessageContent'
import ReferencePreview from './ReferencePreview'
import { cn } from '../primitives/cn'
import { useChatMockStore } from '@/features/chat/store/chatMock'
import { nodesToPlainText, parseTextContent } from '@/features/chat/utils/textContent'

function formatTime(iso: string) {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export default function MessageItem({
  message,
  isCurrentUser,
  sender,
  isActive,
}: {
  message: Message
  isCurrentUser: boolean
  sender?: User
  isActive?: boolean
}) {
  const [showActions, setShowActions] = useState(false)

  const senderName = sender?.name ?? message.fromId

  const bubbleCls = useMemo(
    () =>
      cn(
        'relative rounded-2xl px-4 py-2 text-sm font-medium transition-shadow',
        isCurrentUser ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-900',
        isActive && 'ring-2 ring-amber-300 shadow',
      ),
    [isCurrentUser, isActive],
  )

  const setReferenceMsgId = useChatMockStore((s) => s.setReferenceMsgId)
  const getMessageById = useChatMockStore((s) => s.getMessageById)
  const setActiveMsgId = useChatMockStore((s) => s.setActiveMsgId)
  const recallMessage = useChatMockStore((s) => s.recallMessage)

  const referenced = message.referenceId ? getMessageById(message.referenceId) : undefined

  const copyText = useMemo(() => {
    if (message.type !== 'text') return message.content
    const nodes = parseTextContent(message.content)
    return nodesToPlainText(nodes)
  }, [message.content, message.type])

  const canRecall = isCurrentUser && message.type !== 'recall'

  return (
    <div
      data-msg-id={message.id}
      className={cn('group relative flex gap-2', isCurrentUser ? 'justify-end' : 'justify-start')}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {!isCurrentUser && (
        <div className="self-end">
          <Avatar name={senderName} src={sender?.avatar} size="md" />
        </div>
      )}

      <div className={cn('flex max-w-[80%] flex-col', isCurrentUser ? 'items-end' : 'items-start')}>
        {!isCurrentUser && <div className="mb-1 text-xs text-gray-600">{senderName}</div>}

        <div className="relative">
          <div className={bubbleCls}>
            <MessageContent message={message} isCurrentUser={isCurrentUser} />
            <div
              className={cn(
                'mt-1 text-right text-[11px]',
                isCurrentUser ? 'text-indigo-100' : 'text-gray-500',
              )}
            >
              {formatTime(message.createTime)}
            </div>
          </div>

          {showActions && (
            <div
              className={cn(
                'absolute -top-4 z-20 flex items-center gap-1 rounded-full bg-white px-2 py-1 shadow',
                isCurrentUser ? 'right-2' : 'left-2',
              )}
            >
              <Tooltip content="引用">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => setReferenceMsgId(message.id)}
                >
                  <Icon name="reply" />
                </Button>
              </Tooltip>
              <Tooltip content="复制">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => navigator.clipboard.writeText(copyText)}
                >
                  <Icon name="copy" />
                </Button>
              </Tooltip>
              {canRecall && (
                <Tooltip content="撤回">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-red-600"
                    onClick={() => recallMessage(message.id)}
                  >
                    <Icon name="recall" />
                  </Button>
                </Tooltip>
              )}
            </div>
          )}
        </div>

        {message.referenceId && (
          <ReferencePreview
            referenced={referenced}
            alignRight={isCurrentUser}
            onJump={
              referenced
                ? () => {
                    setActiveMsgId(referenced.id)
                  }
                : undefined
            }
          />
        )}
      </div>

      {isCurrentUser && (
        <div className="self-end">
          <Avatar name={senderName} src={sender?.avatar} size="md" />
        </div>
      )}
    </div>
  )
}
