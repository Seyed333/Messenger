import React, { useEffect, useMemo, useState } from 'react'
import { useSession } from '../store/useSession'
import { useChats } from '../store/useChats'
import { useMessages } from '../store/useMessages'
import { ChatListItem } from '../components/ChatListItem'
import { Avatar } from '../components/Avatar'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { MessageBubble } from '../components/MessageBubble'
import { Composer } from '../components/Composer'
import { cn } from '../lib/classnames'
import { api } from '../api'
import type { User } from '../types'
import { ThemeToggle } from '../components/ThemeToggle'
import { chatHub } from '../realtime/chatHub'

export default function MessengerPage() {
  const { session, logout } = useSession()
  const { chats, activeChatId, loadChats, setActiveChat, createChat, isLoading } = useChats()
const { byChat, load, send, simulateIncoming, appendIncoming} = useMessages()

  const [search, setSearch] = useState('')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [newChatTitle, setNewChatTitle] = useState('')

  useEffect(() => {
    void loadChats()
  }, [loadChats])

  useEffect(() => {
    if (activeChatId) void load(activeChatId)
  }, [activeChatId, load])

  
    // 🔴 SignalR: join active chat room
  useEffect(() => {
    if (!activeChatId) return

    chatHub.invoke('JoinChat', activeChatId).catch(console.error)

    return () => {
      chatHub.invoke('LeaveChat', activeChatId).catch(console.error)
    }
  }, [activeChatId])

  // 🔴 SignalR: receive real-time messages
  useEffect(() => {
    const handler = (msg: any) => {
      if (msg.senderId === session?.user.id) return
      appendIncoming(msg)
    }

    chatHub.on('message:new', handler)

    return () => {
      chatHub.off('message:new', handler)
    }
  }, [appendIncoming, session?.user.id])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return chats
    return chats.filter((c) => c.title.toLowerCase().includes(q))
  }, [chats, search])

  const activeChat = useMemo(() => chats.find((c) => c.id === activeChatId) ?? null, [chats, activeChatId])
  const messages = useMemo(() => (activeChatId ? byChat[activeChatId] ?? [] : []), [byChat, activeChatId])

  const [users, setUsers] = useState<Record<string, User>>({})
  useEffect(() => {
    // In the real backend you would fetch participants; in mock we infer from localStorage via /api later.
    // We'll show avatar based on chat title for now.
    const me = session?.user
    if (me) setUsers((u) => ({ ...u, [me.id]: me }))
  }, [session])

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 dark:bg-slate-900 transition-colors">
      <div className="mx-auto max-w-[1200px] p-4 md:p-6">
        <div className="rounded-3xl border border-slate-100 bg-white dark:bg-slate-800 shadow-soft overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] min-h-[78vh]">
            {/* Sidebar */}
            <aside className="border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/60">
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={session?.user.displayName ?? 'You'} seed={session?.user.avatarSeed ?? 'seed'} size={40} />
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{session?.user.displayName ?? 'You'}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Online • Demo</div>
                  </div>
                </div>
                <ThemeToggle />
                <Button variant="ghost" onClick={() => void logout()} title="Logout">
                  🚪
                </Button>
              </div>

              <div className="px-4 pb-4 flex gap-2">
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats…" />
                <Button onClick={() => setNewChatOpen(true)} title="New chat">
                  ＋
                </Button>
              </div>

              <div className="px-3 pb-4">
                <div className="space-y-2 overflow-auto max-h-[56vh] md:max-h-[66vh] scrollbar pr-1">
                  {filtered.map((chat) => (
                    <ChatListItem
                      key={chat.id}
                      chat={chat}
                      active={chat.id === activeChatId}
                      onClick={() => void setActiveChat(chat.id)}
                    />
                  ))}
                  {!filtered.length && !isLoading ? (
                    <div className="p-4 text-sm text-slate-600">No chats found.</div>
                  ) : null}
                </div>
              </div>
            </aside>

            {/* Main */}
            <main className="flex flex-col flex-1 bg-white dark:bg-slate-800 dark:bg-slate-800 transition-colors surface">
              {activeChat ? (
                <>
                  <header className="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={activeChat.title} seed={activeChat.id} size={40} />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{activeChat.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Private chat</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => activeChatId && void simulateIncoming(activeChatId)}
                        title="Simulate receiving a message (mock mode)"
                      >
                        ✨
                      </Button>
                    </div>
                  </header>

                  <section className="flex-1 p-4 overflow-auto scrollbar bg-[radial-gradient(circle_at_20%_0%,rgba(148,163,184,0.18),transparent_35%),radial-gradient(circle_at_90%_30%,rgba(148,163,184,0.14),transparent_40%)] surface">
                    <div className="flex flex-col gap-3">
                      {messages.map((m) => (
                        <MessageBubble
                          key={m.id}
                          msg={m}
                          isMe={m.senderId === session?.user.id}
                          sender={users[m.senderId]}
                        />
                      ))}
                    </div>
                    <div className="h-4" />
                  </section>

                  <footer className="p-4 border-t border-slate-100 bg-white dark:bg-slate-800">
                    <Composer onSend={(text, attachments) => activeChatId ? send(activeChatId, text, attachments) : Promise.resolve()} />
                    <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                      API mode: <span className="font-mono">{import.meta.env.VITE_API_MODE ?? 'mock'}</span> • In HTTP mode, requests go to <span className="font-mono">/api</span> (proxied to <span className="font-mono">http://localhost:5000</span>).
                    </div>
                  </footer>
                </>
              ) : (
                <div className="flex-1 grid place-items-center p-6 surface">
                  <div className="text-center">
                    <div className="text-xl font-semibold">No chat selected</div>
                    <div className="text-slate-600 mt-1">Create a chat to start.</div>
                    <div className="mt-3">
                      <Button onClick={() => setNewChatOpen(true)}>New chat</Button>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>

        <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Built with React + TypeScript + Tailwind. Mock data persists in your browser localStorage.
        </div>
      </div>
      <Modal
      open={newChatOpen}
      title="Create a new chat"
      onClose={() => setNewChatOpen(false)}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setNewChatOpen(false)}>Cancel</Button>
          <Button
            onClick={() => {
              void (async () => {
                await createChat(newChatTitle)
                setNewChatTitle('')
                setNewChatOpen(false)
              })()
            }}
            disabled={!newChatTitle.trim()}
          >
            Create
          </Button>
        </div>
      }
    >
      <div className="text-sm text-slate-700">This creates a private chat (frontend demo).</div>
      <div className="mt-3">
        <Input value={newChatTitle} onChange={(e) => setNewChatTitle(e.target.value)} placeholder="Chat title (e.g. Sarah)" />
      </div>
    </Modal>
    </div>

    
  )
}
