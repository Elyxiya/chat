import { create } from 'zustand'

export type CallStatus = 'idle' | 'ringing' | 'connected' | 'ended'

type VideoChatState = {
  open: boolean
  minimized: boolean

  kind: 'voice' | 'video'
  targetName: string

  status: CallStatus
  startedAt: number | null
  endedAt: number | null

  sessionId: string | null

  /**
   * Open a call.
   * - If there is already an active call (ringing/connected), it will restore that call instead of creating a new one.
   * - Returns the active sessionId.
   */
  openCall: (kind: 'voice' | 'video', targetName?: string) => string

  /** Restore existing call window */
  openExisting: (sessionId: string) => void

  connect: () => void
  end: () => void

  minimize: () => void
  restore: () => void
  close: () => void
}

function newSessionId() {
  return String(Date.now())
}

export const useVideoChatModal = create<VideoChatState>((set, get) => ({
  open: false,
  minimized: false,

  kind: 'voice',
  targetName: '对方',

  status: 'idle',
  startedAt: null,
  endedAt: null,

  sessionId: null,

  openCall: (kind, targetName = '对方') => {
    const current = get()

    // If there is an active call already, just restore it.
    if (current.open && (current.status === 'ringing' || current.status === 'connected') && current.sessionId) {
      set({ minimized: false })
      return current.sessionId
    }

    const sessionId = newSessionId()
    set({
      open: true,
      minimized: false,
      kind,
      targetName,
      status: 'ringing',
      startedAt: null,
      endedAt: null,
      sessionId,
    })
    return sessionId
  },

  openExisting: (sessionId) => {
    const current = get()
    if (!current.open) return
    if (current.sessionId !== sessionId) return
    set({ minimized: false })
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

  minimize: () => {
    if (!get().open) return
    set({ minimized: true })
  },

  restore: () => {
    if (!get().open) return
    set({ minimized: false })
  },

  close: () =>
    set({
      open: false,
      minimized: false,
      status: 'idle',
      startedAt: null,
      endedAt: null,
      sessionId: null,
    }),
}))
