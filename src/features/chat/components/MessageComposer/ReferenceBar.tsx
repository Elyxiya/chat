import { Button } from '@/features/chat/components/primitives/Button'
import { cn } from '@/features/chat/components/primitives/cn'

export default function ReferenceBar({
  title,
  content,
  onClear,
}: {
  title: string
  content: string
  onClear: () => void
}) {
  return (
    <div className={cn('mb-2 flex items-start justify-between gap-3 rounded-md border border-gray-200 bg-gray-50 px-3 py-2')}>
      <div className="min-w-0">
        <div className="text-xs font-semibold text-gray-700">引用：{title}</div>
        <div className="mt-0.5 truncate text-xs text-gray-600">{content}</div>
      </div>
      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={onClear}>
        取消
      </Button>
    </div>
  )
}






