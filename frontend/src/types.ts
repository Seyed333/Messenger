export type User = {
  id: string
  displayName: string
  avatarSeed: string
}

export type Attachment = {
  id: string
  kind: 'image' | 'video' | 'audio' | 'file'
  name: string
  mime: string
  size: number
  // For now we store as a data URL in mock mode; later your backend will return a URL.
  url: string
}

export type Message = {
  id: string
  chatId: string
  senderId: string
  text: string
  createdAt: string // ISO
  attachments?: Attachment[]
  status: 'sent' | 'delivered' | 'read'
}

export type Chat = {
  id: string
  isPinned?: boolean
  participantIds: string[]
  title: string
  lastMessageAt: string
  lastMessagePreview: string
  unreadCount: number
}

export type AuthSession = {
  user: User
  token: string
}
