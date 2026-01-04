import type { AuthSession, Chat, Message, Attachment } from '../types'

export type ApiMode = 'mock' | 'http'

export type Api = {
  auth: {
    login: (displayName: string) => Promise<AuthSession>
    me: () => Promise<AuthSession | null>
    logout: () => Promise<void>
  }
  chats: {
    list: () => Promise<Chat[]>
    get: (chatId: string) => Promise<Chat>
    createDirect: (title: string) => Promise<Chat>
    markRead: (chatId: string) => Promise<void>
  }
  messages: {
    list: (chatId: string) => Promise<Message[]>
    send: (chatId: string, payload: { text: string; attachments?: Attachment[] }) => Promise<Message>
    // Simulated incoming message for demo (works in mock mode)
    simulateIncoming: (chatId: string) => Promise<Message>
  }
}

export function getApiMode(): ApiMode {
  const mode = import.meta.env.VITE_API_MODE
  return mode === 'http' ? 'http' : 'mock'
}
