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

export default function MessageContent({
  message,
  isCurrentUser,
}: {
  message: Message
  isCurrentUser: boolean
}) {
  const openCall = useVideoChatModal((s) => s.openCall)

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
      return (
        <CallMessage
          kind={payload?.kind ?? 'voice'}
          direction={payload?.direction ?? 'outgoing'}
          durationSec={payload?.durationSec}
          status={payload?.status}
          onOpen={() => openCall(payload?.kind ?? 'voice', '对方')}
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
