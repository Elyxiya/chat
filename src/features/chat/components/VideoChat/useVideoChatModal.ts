import { create } from 'zustand'

export type CallStatus = 'idle' | 'ringing' | 'connected' | 'ended'

type VideoChatState = {
  open: boolean
  kind: 'voice' | 'video'
  targetName: string

  status: CallStatus
  startedAt: number | null
  endedAt: number | null

  sessionId: string | null

  openCall: (kind: 'voice' | 'video', targetName?: string) => string
  connect: () => void
  end: () => void
  close: () => void
}

function newSessionId() {
  return String(Date.now())
}

export const useVideoChatModal = create<VideoChatState>((set, get) => ({
  open: false,
  kind: 'voice',
  targetName: '对方',

  status: 'idle',
  startedAt: null,
  endedAt: null,

  sessionId: null,

  openCall: (kind, targetName = '对方') => {
    const sessionId = newSessionId()
    set({
      open: true,
      kind,
      targetName,
      status: 'ringing',
      startedAt: null,
      endedAt: null,
      sessionId,
    })
    return sessionId
  },

  connect: () => {
    if (!get().open) return
    if (get().status !== 'ringing') return
    set({ status: 'connected', startedAt: Date.now() })
  },

  end: () => {
    if (!get().open) return
    if (get().status === 'ended' || get().status === 'idle') return
    set({ status: 'ended', endedAt: Date.now() })
  },

  close: () => set({ open: false, status: 'idle', startedAt: null, endedAt: null, sessionId: null }),
}))
