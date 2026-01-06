import { create } from 'zustand'

export type ToastItem = {
  id: string
  message: string
  type?: 'info' | 'error' | 'success'
  createdAt: number
  durationMs?: number
}

type ToastState = {
  toasts: ToastItem[]
  push: (toast: Omit<ToastItem, 'id' | 'createdAt'> & { durationMs?: number }) => void
  remove: (id: string) => void
  clear: () => void
}

function uid() {
  return String(Date.now()) + '-' + Math.random().toString(16).slice(2)
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        {
          id: uid(),
          createdAt: Date.now(),
          type: toast.type ?? 'info',
          durationMs: toast.durationMs ?? 2400,
          message: toast.message,
        },
      ],
    })),
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}))

export function useToast() {
  const push = useToastStore((s) => s.push)
  return {
    info: (message: string, durationMs?: number) => push({ message, type: 'info', durationMs }),
    success: (message: string, durationMs?: number) => push({ message, type: 'success', durationMs }),
    error: (message: string, durationMs?: number) => push({ message, type: 'error', durationMs }),
  }
}

