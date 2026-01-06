import type { Message } from '@/features/chat/types'
import { cn } from '@/features/chat/components/primitives/cn'

function preview(text: string) {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > 80 ? t.slice(0, 80) + '…' : t
}

export default function ReferencePreview({
  referenced,
  alignRight,
  onJump,
}: {
  referenced: Message | undefined
  alignRight: boolean
  onJump?: () => void
}) {
  const base = cn(
    'mt-2 max-w-[70%] rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600',
    alignRight && 'self-end',
    onJump && 'cursor-pointer hover:bg-gray-100',
  )

  if (!referenced) {
    return <div className={base}>引用消息已不可用</div>
  }

  return (
    <div className={base} role={onJump ? 'button' : undefined} tabIndex={onJump ? 0 : undefined} onClick={onJump}>
      <div className="font-semibold text-gray-700">引用 #{referenced.id}</div>
      <div className="mt-0.5 truncate">{preview(referenced.content)}</div>
    </div>
  )
}
