import type { User } from '@/features/chat/types'

// The structured format we store in Message.content for text messages.
export type TextNode =
  | { type: 'text'; content: string }
  | { type: 'at'; user: User }

export type TextParts = TextNode[]

export function nodesToPlainText(nodes: TextParts) {
  return nodes
    .map((n) => {
      if (n.type === 'text') return n.content
      return '@' + n.user.name
    })
    .join('')
}

/**
 * Backward-compatible parser:
 * - If input is JSON array of TextNode => return it
 * - Else treat input as plain text and parse best-effort mentions (@xxx)
 */
export function parseTextContent(input: string): TextParts {
  const fromJson = safeParseNodes(input)
  if (fromJson) return fromJson
  return parsePlainTextToNodes(input)
}

export function safeParseNodes(input: string): TextParts | null {
  try {
    const data = JSON.parse(input)
    if (!Array.isArray(data)) return null

    const nodes: TextNode[] = []
    for (const item of data) {
      if (!item || typeof item !== 'object') return null
      if (item.type === 'text' && typeof (item as any).content === 'string') {
        nodes.push({ type: 'text', content: (item as any).content })
        continue
      }
      if (item.type === 'at' && (item as any).user && typeof (item as any).user.name === 'string') {
        const u = (item as any).user
        nodes.push({ type: 'at', user: { id: String(u.id ?? u.name), name: String(u.name), avatar: u.avatar, badge: u.badge } })
        continue
      }
      return null
    }

    return nodes
  } catch {
    return null
  }
}

/**
 * Best-effort legacy support: parse "@xxx" sequences from plain text.
 */
export function parsePlainTextToNodes(input: string): TextParts {
  const nodes: TextNode[] = []

  // Match @xxx where xxx is 1-20 non-space chars
  const re = /@([^\s@]{1,20})/g
  let lastIndex = 0
  let m: RegExpExecArray | null

  while ((m = re.exec(input))) {
    const start = m.index
    const end = re.lastIndex

    if (start > lastIndex) {
      nodes.push({ type: 'text', content: input.slice(lastIndex, start) })
    }

    const name = m[1]
    nodes.push({ type: 'at', user: { id: name, name } })

    lastIndex = end
  }

  if (lastIndex < input.length) {
    nodes.push({ type: 'text', content: input.slice(lastIndex) })
  }

  return nodes.length ? nodes : [{ type: 'text', content: input }]
}
