export type User = {
  id: string
  name: string
  avatar?: string
  badge?: string[]
}

export type MessageType = 'text' | 'emoji' | 'call' | 'file' | 'recall'

export type Message = {
  id: string
  type: MessageType
  content: string
  fromId: string
  toId?: string
  createTime: string
  isShowTime?: boolean

  /** reply/reference */
  referenceId?: string
}
