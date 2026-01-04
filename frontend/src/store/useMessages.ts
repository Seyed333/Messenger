import { create } from 'zustand'
import type { Attachment, Message } from '../types'
import { api } from '../api'
import { useChats } from './useChats'

type State = {
  byChat: Record<string, Message[]>
  isLoading: boolean
  error: string | null

  load: (chatId: string) => Promise<void>
  send: (chatId: string, text: string, attachments?: Attachment[]) => Promise<void>
  simulateIncoming: (chatId: string) => Promise<void>
  appendIncoming: (msg: Message) => void
}

export const useMessages = create<State>((set, get) => ({
  byChat: {},
  isLoading: false,
  error: null,

  load: async (chatId: string) => {
    set({ isLoading: true, error: null })
    try {
      const msgs = await api.messages.list(chatId)
      set((s) => ({ byChat: { ...s.byChat, [chatId]: msgs }, isLoading: false }))
    } catch (e: any) {
      set({ error: e?.message ?? 'Failed to load messages', isLoading: false })
    }
  },

  send: async (chatId: string, text: string, attachments?: Attachment[]) => {
    const msg = await api.messages.send(chatId, { text, attachments })
    set((s) => ({ byChat: { ...s.byChat, [chatId]: [...(s.byChat[chatId] ?? []), msg] } }))
    useChats.getState().bumpChatFromMessage(msg)
  },

  simulateIncoming: async (chatId: string) => {
    const msg = await api.messages.simulateIncoming(chatId)
    set((s) => ({ byChat: { ...s.byChat, [chatId]: [...(s.byChat[chatId] ?? []), msg] } }))
    useChats.getState().bumpChatFromMessage(msg)
  },
  appendIncoming: (msg) => {
    set((s) => ({
      byChat: {
        ...s.byChat,
        [msg.chatId]: [...(s.byChat[msg.chatId] ?? []), msg],
      },
    }))
    useChats.getState().bumpChatFromMessage(msg)
  },

}))
