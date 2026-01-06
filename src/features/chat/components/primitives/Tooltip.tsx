import { ReactNode } from 'react'

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  // Minimal fallback tooltip (native title). Later we can swap to Radix.
  if (typeof content === 'string') {
    return <span title={content}>{children}</span>
  }
  return <span>{children}</span>
}







