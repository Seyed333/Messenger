import type { Api } from './api'
import type { Attachment, AuthSession, Chat, Message } from '../types'

const base = '' // Vite proxy will forward /api to http://localhost:5000

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(base + path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`)
  }
  return (await res.json()) as T
}

export const httpApi: Api = {
  auth: {
    login: async (displayName: string): Promise<AuthSession> => {
      return await http<AuthSession>('/api/auth/login', { method: 'POST', body: JSON.stringify({ displayName }) })
    },
    me: async (): Promise<AuthSession | null> => {
      return await http<AuthSession | null>('/api/auth/me')
    },
    logout: async (): Promise<void> => {
      await http<void>('/api/auth/logout', { method: 'POST' })
    },
  },
  chats: {
    list: async (): Promise<Chat[]> => await http<Chat[]>('/api/chats'),
    get: async (chatId: string): Promise<Chat> => await http<Chat>(`/api/chats/${chatId}`),
    createDirect: async (title: string): Promise<Chat> =>
      await http<Chat>('/api/chats', { method: 'POST', body: JSON.stringify({ title }) }),
    markRead: async (chatId: string): Promise<void> => {
      await http<void>(`/api/chats/${chatId}/read`, { method: 'POST' })
    },
  },
  messages: {
    list: async (chatId: string): Promise<Message[]> => await http<Message[]>(`/api/chats/${chatId}/messages`),
    send: async (chatId: string, payload: { text: string; attachments?: Attachment[] }): Promise<Message> =>
      await http<Message>(`/api/chats/${chatId}/messages`, { method: 'POST', body: JSON.stringify(payload) }),
    simulateIncoming: async (): Promise<Message> => {
      throw new Error('simulateIncoming is only available in mock mode.')
    },
  },
}
