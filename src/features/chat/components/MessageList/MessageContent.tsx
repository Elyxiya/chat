import type { Message } from '@/features/chat/types'
import EmojiMessage from './message-types/EmojiMessage'
import RecallMessage from './message-types/RecallMessage'
import TextMessage from './message-types/TextMessage'
import FileMessage from './message-types/FileMessage'
import CallMessage from './message-types/CallMessage'
import {
  safeJsonParse,
  type CallPayload,
  type FilePayload,
} from '@/features/chat/utils/messagePayload'
import { useVideoChatModal } from '@/features/chat/components/VideoChat/useVideoChatModal'
import { useCallDetailModal } from '@/features/chat/components/VideoChat/useCallDetailModal'

export default function MessageContent({
  message,
  isCurrentUser,
}: {
  message: Message
  isCurrentUser: boolean
}) {
  const openCall = useVideoChatModal((s) => s.openCall)
  const openExisting = useVideoChatModal((s) => s.openExisting)
  const showCallDetail = useCallDetailModal((s) => s.show)

  switch (message.type) {
    case 'text':
      return <TextMessage content={message.content} />
    case 'emoji':
      return <EmojiMessage src={message.content} />
    case 'file': {
      const payload = safeJsonParse<FilePayload>(message.content)
      const name = payload?.name ?? 'unknown-file'
      return (
        <FileMessage
          fileName={name}
          fileSize={payload?.size}
          url={payload?.url}
          mime={payload?.mime}
        />
      )
    }
    case 'call': {
      const payload = safeJsonParse<CallPayload>(message.content)
      const kind = payload?.kind ?? 'voice'
      const status = payload?.status ?? 'ringing'
      const durationSec = payload?.durationSec
      const sessionId = payload?.sessionId

      return (
        <CallMessage
          kind={kind}
          direction={payload?.direction ?? 'outgoing'}
          durationSec={durationSec}
          status={status}
          onOpen={() => {
            if (status === 'ringing' || status === 'connected') {
              if (sessionId) openExisting(sessionId)
              else openCall(kind, '对方')
            } else {
              showCallDetail({
                kind,
                targetName: '对方',
                status,
                durationSec,
              })
            }
          }}
        />
      )
    }
    case 'recall':
      return <RecallMessage isCurrentUser={isCurrentUser} />
    default:
      return (
        <div className="text-xs text-gray-500">Unsupported message type: {String(message.type)}</div>
      )
  }
}
