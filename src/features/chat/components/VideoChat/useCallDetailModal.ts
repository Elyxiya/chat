import { create } from 'zustand'
import type { CallKind } from '@/features/chat/utils/messagePayload'

type CallDetailState = {
  open: boolean
  kind: CallKind
  targetName: string
  status: 'ringing' | 'connected' | 'ended' | 'missed'
  durationSec?: number

  show: (params: {
    kind: CallKind
    targetName: string
    status: 'ringing' | 'connected' | 'ended' | 'missed'
    durationSec?: number
  }) => void
  close: () => void
}

export const useCallDetailModal = create<CallDetailState>((set) => ({
  open: false,
  kind: 'voice',
  targetName: '对方',
  status: 'ended',
  durationSec: undefined,

  show: (params) => set({ open: true, ...params }),
  close: () => set({ open: false }),
}))

