import { create } from 'zustand'
import type { Message, User } from '../types'
import type { CallPayload } from '@/features/chat/utils/messagePayload'

// Mock data for development
const mockUsers: Record<string, User> = {
  '1': { id: '1', name: '当前用户' },
  '2': { id: '2', name: '其他用户', badge: ['vip'] },
}

const initialMessages: Message[] = [
  {
    id: '1',
    type: 'text',
    content: '你好！这是一条测试消息',
    fromId: '2',
    toId: '1',
    createTime: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'text',
    content: '你好！这是回复消息（引用上一条）',
    fromId: '1',
    toId: '2',
    createTime: new Date().toISOString(),
    referenceId: '1',
  },
]

function extractObjectUrlFromFileMessage(msg: Message): string | null {
  if (msg.type !== 'file') return null
  try {
    const payload = JSON.parse(msg.content) as { url?: string }
    return typeof payload.url === 'string' ? payload.url : null
  } catch {
    return null
  }
}

function isCallMessage(msg: Message): msg is Message & { type: 'call' } {
  return msg.type === 'call'
}

type ChatStore = {
  currentUserId: string
  messages: Message[]
  usersById: Record<string, User>

  // reference / reply
  referenceMsgId: string | null
  setReferenceMsgId: (id: string | null) => void

  // jump/highlight
  activeMsgId: string | null
  setActiveMsgId: (id: string | null) => void

  // object urls (for file preview)
  objectUrls: Set<string>
  revokeAllObjectUrls: () => void

  addMessage: (msg: Message) => void
  getMessageById: (id: string) => Message | undefined
  recallMessage: (id: string) => void

  // call message state update
  updateCallBySession: (sessionId: string, patch: Partial<CallPayload>) => void

  reset: () => void
}

export const useChatMockStore = create<ChatStore>((set, get) => ({
  currentUserId: '1',
  messages: initialMessages,
  usersById: mockUsers,

  referenceMsgId: null,
  setReferenceMsgId: (id) => set({ referenceMsgId: id }),

  activeMsgId: null,
  setActiveMsgId: (id) => set({ activeMsgId: id }),

  objectUrls: new Set<string>(),
  revokeAllObjectUrls: () => {
    const urls = Array.from(get().objectUrls)
    urls.forEach((u) => {
      try {
        URL.revokeObjectURL(u)
      } catch {
        // ignore
      }
    })
    set({ objectUrls: new Set<string>() })
  },

  addMessage: (msg) =>
    set((s) => {
      const nextMessages = [...s.messages, msg]

      // auto-track file message objectURL
      const maybeUrl = extractObjectUrlFromFileMessage(msg)
      if (!maybeUrl) return { messages: nextMessages }

      const nextUrls = new Set(s.objectUrls)
      nextUrls.add(maybeUrl)
      return { messages: nextMessages, objectUrls: nextUrls }
    }),

  getMessageById: (id) => get().messages.find((m) => m.id === id),

  recallMessage: (id) =>
    set((s) => {
      const next = s.messages.map((m) => {
        if (m.id !== id) return m
        return {
          ...m,
          type: 'recall' as const,
          // Keep content for reference preview; UI will show recall instead.
        }
      })
      return { messages: next }
    }),

  updateCallBySession: (sessionId, patch) =>
    set((s) => {
      const next = s.messages.map((m) => {
        if (!isCallMessage(m)) return m
        try {
          const payload = JSON.parse(m.content) as CallPayload
          if (payload.sessionId !== sessionId) return m
          const nextPayload: CallPayload = { ...payload, ...patch }
          return { ...m, content: JSON.stringify(nextPayload) }
        } catch {
          return m
        }
      })
      return { messages: next }
    }),

  reset: () => {
    // Revoke all objectURL previews to avoid memory leak
    get().revokeAllObjectUrls()

    set({
      messages: initialMessages,
      referenceMsgId: null,
      activeMsgId: null,
    })
  },
}))
