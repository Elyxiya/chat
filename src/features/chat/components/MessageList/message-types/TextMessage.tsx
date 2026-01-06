import { cn } from '@/features/chat/components/primitives/cn'
import { parseTextContent } from '@/features/chat/utils/textContent'

export default function TextMessage({ content }: { content: string }) {
  const nodes = parseTextContent(content)

  return (
    <div className="whitespace-pre-wrap break-words">
      {nodes.map((n, idx) => {
        if (n.type === 'text') {
          return <span key={idx}>{n.content}</span>
        }
        return (
          <span
            key={idx}
            className={cn(
              'mx-0.5 inline-flex items-center rounded bg-indigo-50 px-1.5 py-0.5 text-[0.95em] font-semibold text-indigo-700',
            )}
          >
            @{n.user.name}
          </span>
        )
      })}
    </div>
  )
}
