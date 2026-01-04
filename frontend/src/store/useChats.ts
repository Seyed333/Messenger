import { create } from 'zustand'
import type { Chat, Message } from '../types'
import { api } from '../api'
import { chatHub } from '../realtime/chatHub'


type State = {
  chats: Chat[]
  activeChatId: string | null
  isLoading: boolean
  error: string | null

  loadChats: () => Promise<void>
  setActiveChat: (chatId: string) => Promise<void>
  createChat: (title: string) => Promise<void>

  // optimistic update helper
  bumpChatFromMessage: (msg: Message) => void
}

export const useChats = create<State>((set, get) => ({
  chats: [],
  activeChatId: null,
  isLoading: false,
  error: null,

  loadChats: async () => {
    set({ isLoading: true, error: null })
    try {
      const chats = await api.chats.list()
      set({ chats, isLoading: false, activeChatId: chats[0]?.id ?? null })
    } catch (e: any) {
      set({ error: e?.message ?? 'Failed to load chats', isLoading: false })
    }
  },

  setActiveChat: async (chatId: string) => {
    set({ activeChatId: chatId })
    try {
      await api.chats.markRead(chatId)
      await chatHub.invoke('JoinChat', chatId)
      set((s) => ({
        chats: s.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
      }))
    } catch {
      // ignore
    }
  },

  createChat: async (title: string) => {
    const chat = await api.chats.createDirect(title)
    set((s) => ({ chats: [chat, ...s.chats], activeChatId: chat.id }))
  },

  bumpChatFromMessage: (msg: Message) => {
    set((s) => {
      const chats = s.chats.slice()
      const idx = chats.findIndex((c) => c.id === msg.chatId)
      if (idx < 0) return s
      const chat = chats[idx]
      const preview = msg.text?.trim() ? msg.text.slice(0, 60) : (msg.attachments?.[0]?.name ?? 'Attachment')
      const updated: Chat = { ...chat, lastMessageAt: msg.createdAt, lastMessagePreview: preview }
      chats.splice(idx, 1)
      chats.unshift(updated)
      return { ...s, chats }
    })
  },
}))
