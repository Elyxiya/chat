import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/features/chat/components/primitives/cn'

const EMOJIS = ['😀', '😁', '😂', '🤣', '😊', '😍', '😘', '😎', '🤔', '😭', '😡', '👍', '🙏', '🎉', '❤️']

export default function EmojiPicker({
  onSelect,
}: {
  onSelect: (emoji: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  const emojis = useMemo(() => EMOJIS, [])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return
      if (ref.current.contains(e.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className={cn(
          'h-9 w-9 rounded-md border border-gray-300 bg-white text-sm hover:bg-gray-50',
        )}
        onClick={() => setOpen((v) => !v)}
        title="表情"
      >
        😊
      </button>

      {open && (
        <div className="absolute bottom-11 right-0 z-30 w-[240px] rounded-lg border border-gray-200 bg-white p-2 shadow">
          <div className="grid grid-cols-8 gap-1">
            {emojis.map((e) => (
              <button
                key={e}
                type="button"
                className="h-8 w-8 rounded hover:bg-gray-100"
                onClick={() => {
                  onSelect(e)
                  setOpen(false)
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}






