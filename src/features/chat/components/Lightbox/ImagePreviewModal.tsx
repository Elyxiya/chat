import { useEffect } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'

export default function ImagePreviewModal({
  open,
  src,
  alt,
  onClose,
}: {
  open: boolean
  src: string
  alt?: string
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className={cn('relative max-h-[90vh] max-w-[92vw] rounded-xl bg-black/20 p-2')}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={src}
          alt={alt ?? 'image'}
          className="max-h-[88vh] max-w-[90vw] object-contain"
          draggable={false}
        />
        <button
          className="absolute right-2 top-2 rounded-md bg-white/10 px-2 py-1 text-xs text-white hover:bg-white/20"
          onClick={onClose}
        >
          关闭 (Esc)
        </button>
      </div>
    </div>
  )
}


