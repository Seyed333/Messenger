import type { AuthSession, Chat, Message, User, Attachment } from '../types'
import { nanoid } from '../lib/id'

const KEY = 'messenger_mock_v1'

type Db = {
  session: AuthSession | null
  users: Record<string, User>
  chats: Record<string, Chat>
  messages: Record<string, Message[]>
}

function nowIso(): string {
  return new Date().toISOString()
}

function seed(): Db {
  const me: User = { id: nanoid(), displayName: 'You', avatarSeed: nanoid(6) }
  const alice: User = { id: nanoid(), displayName: 'Alice', avatarSeed: nanoid(6) }
  const bob: User = { id: nanoid(), displayName: 'Bob', avatarSeed: nanoid(6) }

  const chat1: Chat = {
    id: nanoid(),
    participantIds: [me.id, alice.id],
    title: 'Alice',
    lastMessageAt: nowIso(),
    lastMessagePreview: 'Hey! Welcome 👋',
    unreadCount: 1,
    isPinned: true,
  }
  const chat2: Chat = {
    id: nanoid(),
    participantIds: [me.id, bob.id],
    title: 'Bob',
    lastMessageAt: nowIso(),
    lastMessagePreview: 'Send me a photo when you can.',
    unreadCount: 0,
  }

  const msg1: Message = {
    id: nanoid(),
    chatId: chat1.id,
    senderId: alice.id,
    text: 'Hey! Welcome 👋\nThis is a Telegram-like UI demo. You can send messages and attachments.',
    createdAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    status: 'delivered',
  }
  const msg2: Message = {
    id: nanoid(),
    chatId: chat2.id,
    senderId: bob.id,
    text: 'Send me a photo when you can.',
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    status: 'read',
  }

  const db: Db = {
    session: { user: me, token: 'mock-token-' + nanoid(10) },
    users: { [me.id]: me, [alice.id]: alice, [bob.id]: bob },
    chats: { [chat1.id]: chat1, [chat2.id]: chat2 },
    messages: { [chat1.id]: [msg1], [chat2.id]: [msg2] },
  }
  return db
}

export function loadDb(): Db {
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    const db = seed()
    localStorage.setItem(KEY, JSON.stringify(db))
    return db
  }
  try {
    return JSON.parse(raw) as Db
  } catch {
    const db = seed()
    localStorage.setItem(KEY, JSON.stringify(db))
    return db
  }
}

export function saveDb(db: Db): void {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export function resetDb(): void {
  localStorage.removeItem(KEY)
}

export function addMessage(db: Db, chatId: string, msg: Message): Db {
  const list = db.messages[chatId] ?? []
  db.messages[chatId] = [...list, msg]
  const chat = db.chats[chatId]
  if (chat) {
    chat.lastMessageAt = msg.createdAt
    chat.lastMessagePreview = msg.text ? msg.text.slice(0, 60) : (msg.attachments?.[0]?.name ?? 'Attachment')
  }
  return db
}

export function attachmentFromFile(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => {
      const url = String(reader.result || '')
      const mime = file.type || 'application/octet-stream'
      let kind: Attachment['kind'] = 'file'
      if (mime.startsWith('image/')) kind = 'image'
      else if (mime.startsWith('video/')) kind = 'video'
      else if (mime.startsWith('audio/')) kind = 'audio'
      resolve({
        id: nanoid(),
        kind,
        name: file.name,
        mime,
        size: file.size,
        url,
      })
    }
    reader.readAsDataURL(file)
  })
}
