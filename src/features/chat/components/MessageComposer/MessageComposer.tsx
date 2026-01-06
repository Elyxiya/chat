import { useMemo, useRef, useState } from 'react'
import { Button } from '@/features/chat/components/primitives/Button'
import MsgInput, { type MsgInputRef } from './MsgInput'
import { useChatMockStore } from '@/features/chat/store/chatMock'
import ReferenceBar from './ReferenceBar'
import EmojiPicker from './EmojiPicker'
import { useVideoChatModal } from '@/features/chat/components/VideoChat/useVideoChatModal'
import type { TextNode } from '@/features/chat/utils/textContent'
import { useToast } from '@/features/ui/toast/useToast'
import { cn } from '../primitives/cn'

function previewText(text: string) {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > 60 ? t.slice(0, 60) + '…' : t
}

function toTextNodes(msgNodes: ReturnType<MsgInputRef['getNodeList']>): TextNode[] {
  return msgNodes
    .map((n) => {
      if (n.type === 'text') return { type: 'text' as const, content: n.content }
      if (n.type === 'at') {
        try {
          const user = JSON.parse(n.content)
          return {
            type: 'at' as const,
            user: {
              id: String(user.id ?? user.name),
              name: String(user.name),
              avatar: user.avatar,
              badge: user.badge,
            },
          }
        } catch {
          return { type: 'text' as const, content: '' }
        }
      }
      return { type: 'text' as const, content: '' }
    })
    .filter((x) => !(x.type === 'text' && x.content === ''))
}

export default function MessageComposer() {
  const inputRef = useRef<MsgInputRef | null>(null)
  const [value, setValue] = useState('')
  const toast = useToast()

  const currentUserId = useChatMockStore((s) => s.currentUserId)
  const usersById = useChatMockStore((s) => s.usersById)
  const addMessage = useChatMockStore((s) => s.addMessage)
  const referenceMsgId = useChatMockStore((s) => s.referenceMsgId)
  const setReferenceMsgId = useChatMockStore((s) => s.setReferenceMsgId)
  const getMessageById = useChatMockStore((s) => s.getMessageById)

  const openCall = useVideoChatModal((s) => s.openCall)
  const callOpen = useVideoChatModal((s) => s.open)
  const callStatus = useVideoChatModal((s) => s.status)

  const userList = useMemo(() => Object.values(usersById), [usersById])

  const referenceMsg = referenceMsgId ? getMessageById(referenceMsgId) : undefined

  const sendText = () => {
    const nodes = inputRef.current?.getNodeList() ?? []
    const textNodes = toTextNodes(nodes)

    const plain = inputRef.current?.getPlainText() ?? value
    const hasContent = textNodes.some((n) => (n.type === 'text' ? n.content.trim().length > 0 : true))
    if (!hasContent && !plain.trim()) return

    const content = hasContent ? JSON.stringify(textNodes) : plain

    addMessage({
      id: String(Date.now()),
      type: 'text',
      content,
      fromId: currentUserId,
      toId: undefined,
      createTime: new Date().toISOString(),
      referenceId: referenceMsgId ?? undefined,
    })

    setValue('')
    setReferenceMsgId(null)
  }

  const sendEmoji = (emoji: string) => {
    addMessage({
      id: String(Date.now()),
      type: 'emoji',
      content: emoji,
      fromId: currentUserId,
      toId: undefined,
      createTime: new Date().toISOString(),
      referenceId: referenceMsgId ?? undefined,
    })

    setReferenceMsgId(null)
  }

  const onPickFile = (file: File) => {
    const url = URL.createObjectURL(file)

    addMessage({
      id: String(Date.now()),
      type: 'file',
      content: JSON.stringify({
        name: file.name,
        size: file.size,
        mime: file.type || undefined,
        url,
      }),
      fromId: currentUserId,
      toId: undefined,
      createTime: new Date().toISOString(),
      referenceId: referenceMsgId ?? undefined,
    })

    setReferenceMsgId(null)
  }

  const isCallBusy = useMemo(
    () => callOpen && (callStatus === 'ringing' || callStatus === 'connected'),
    [callOpen, callStatus],
  )

  const handleCallClick = (kind: 'voice' | 'video') => {
    if (isCallBusy) {
      toast.info('已有通话进行中，请先结束当前通话')
      return
    }

    const sessionId = openCall(kind, '对方')

    addMessage({
      id: String(Date.now()),
      type: 'call',
      content: JSON.stringify({
        kind,
        direction: 'outgoing',
        status: 'ringing',
        sessionId,
      }),
      fromId: currentUserId,
      toId: undefined,
      createTime: new Date().toISOString(),
      referenceId: referenceMsgId ?? undefined,
    })

    setReferenceMsgId(null)
  }

  const callButtonCls = cn(
    'h-9 w-9 flex items-center justify-center rounded-md border text-sm',
    isCallBusy
      ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
      : 'border-gray-300 bg-white hover:bg-gray-50',
  )

  return (
    <div>
      {referenceMsg && (
        <ReferenceBar
          title={`#${referenceMsg.id}`}
          content={previewText(referenceMsg.content)}
          onClear={() => setReferenceMsgId(null)}
        />
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <MsgInput ref={inputRef} value={value} onChange={setValue} onSend={sendText} users={userList} />
        </div>

        <div className="flex items-center gap-2">
          <EmojiPicker onSelect={sendEmoji} />

          <label
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-300 bg-white text-sm hover:bg-gray-50"
            title="发送文件（mock）"
          >
            📎
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onPickFile(f)
                e.currentTarget.value = ''
              }}
            />
          </label>

          <button
            type="button"
            className={callButtonCls}
            onClick={() => handleCallClick('voice')}
            title={isCallBusy ? '已有通话进行中' : '语音通话（mock）'}
            disabled={isCallBusy}
          >
            📞
          </button>

          <button
            type="button"
            className={callButtonCls}
            onClick={() => handleCallClick('video')}
            title={isCallBusy ? '已有通话进行中' : '视频通话（mock）'}
            disabled={isCallBusy}
          >
            🎥
          </button>

          <Button disabled={!value.trim()} onClick={sendText}>
            发送
          </Button>
        </div>
      </div>
    </div>
  )
}
