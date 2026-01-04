import type { Api } from './api'
import type { Attachment, AuthSession, Chat, Message } from '../types'
import { nanoid } from '../lib/id'
import { addMessage, loadDb, saveDb } from './mockDb'

function delay(ms = 200): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

function nowIso(): string {
  return new Date().toISOString()
}

export const mockApi: Api = {
  auth: {
    login: async (displayName: string): Promise<AuthSession> => {
      await delay()
      const db = loadDb()
      const user = { ...db.session!.user, displayName: displayName.trim() || 'You' }
      db.session = { user, token: 'mock-token-' + nanoid(10) }
      saveDb(db)
      return db.session
    },
    me: async (): Promise<AuthSession | null> => {
      await delay(80)
      return loadDb().session
    },
    logout: async (): Promise<void> => {
      await delay(120)
      const db = loadDb()
      db.session = null
      saveDb(db)
    },
  },
  chats: {
    list: async (): Promise<Chat[]> => {
      await delay()
      const db = loadDb()
      return Object.values(db.chats).sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
    },
    get: async (chatId: string): Promise<Chat> => {
      await delay(120)
      const db = loadDb()
      const chat = db.chats[chatId]
      if (!chat) throw new Error('Chat not found')
      return chat
    },
    createDirect: async (title: string): Promise<Chat> => {
      await delay()
      const db = loadDb()
      const id = nanoid()
      const chat: Chat = {
        id,
        participantIds: [db.session?.user.id ?? 'me', nanoid()],
        title: title.trim() || 'New chat',
        lastMessageAt: nowIso(),
        lastMessagePreview: '',
        unreadCount: 0,
      }
      db.chats[id] = chat
      db.messages[id] = []
      saveDb(db)
      return chat
    },
    markRead: async (chatId: string): Promise<void> => {
      await delay(80)
      const db = loadDb()
      const chat = db.chats[chatId]
      if (chat) chat.unreadCount = 0
      saveDb(db)
    },
  },
  messages: {
    list: async (chatId: string): Promise<Message[]> => {
      await delay(160)
      const db = loadDb()
      return (db.messages[chatId] ?? []).slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    },
    send: async (chatId: string, payload: { text: string; attachments?: Attachment[] }): Promise<Message> => {
      await delay(120)
      const db = loadDb()
      const me = db.session?.user
      if (!me) throw new Error('Not authenticated')
      const msg: Message = {
        id: nanoid(),
        chatId,
        senderId: me.id,
        text: payload.text,
        attachments: payload.attachments ?? [],
        createdAt: nowIso(),
        status: 'sent',
      }
      addMessage(db, chatId, msg)
      saveDb(db)
      // simulate delivery
      setTimeout(() => {
        const db2 = loadDb()
        const msgs = db2.messages[chatId] ?? []
        const idx = msgs.findIndex((m) => m.id === msg.id)
        if (idx >= 0) {
          msgs[idx] = { ...msgs[idx], status: 'delivered' }
          saveDb(db2)
        }
      }, 600)
      return msg
    },
    simulateIncoming: async (chatId: string): Promise<Message> => {
      await delay(220)
      const db = loadDb()
      const chat = db.chats[chatId]
      if (!chat) throw new Error('Chat not found')

      // pick "other" participant id
      const meId = db.session?.user.id ?? 'me'
      const otherId = chat.participantIds.find((id) => id !== meId) ?? nanoid()

      const samples = [
        "Nice! 👍",
        "Got it.",
        "Can you send a photo?",
        "Let's continue later.",
        "😂",
        "That looks great.",
        "Where are you now?",
      ]
      const msg: Message = {
        id: nanoid(),
        chatId,
        senderId: otherId,
        text: samples[Math.floor(Math.random() * samples.length)],
        createdAt: nowIso(),
        status: 'delivered',
      }
      addMessage(db, chatId, msg)
      chat.unreadCount = (chat.unreadCount ?? 0) + 1
      saveDb(db)
      return msg
    },
  },
}
