import { useEffect } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'
import { useToastStore } from './useToast'

export default function ToastViewport() {
  const { toasts, remove } = useToastStore()

  useEffect(() => {
    const timers = toasts.map((t) => {
      const ms = t.durationMs ?? 2400
      return window.setTimeout(() => remove(t.id), ms)
    })
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [toasts, remove])

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[320px] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto rounded-lg border px-3 py-2 text-sm shadow backdrop-blur',
            t.type === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-800',
            t.type === 'error' && 'border-red-200 bg-red-50 text-red-800',
            (!t.type || t.type === 'info') && 'border-gray-200 bg-white/90 text-gray-800',
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 break-words">{t.message}</div>
            <button
              className="rounded px-1 text-xs text-gray-500 hover:bg-black/5"
              onClick={() => remove(t.id)}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

