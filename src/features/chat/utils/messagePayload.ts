export type FilePayload = {
  name: string
  size?: number
  /** local preview url (objectURL) for mock/demo */
  url?: string
  mime?: string
}

export type CallKind = 'voice' | 'video'

export type CallPayload = {
  kind: CallKind
  direction: 'incoming' | 'outgoing'
  durationSec?: number
  status?: 'ringing' | 'connected' | 'ended' | 'missed'
  /** correlate with modal session */
  sessionId?: string
}

export function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}
