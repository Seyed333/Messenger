import React from 'react'
import type { Chat } from '../types'
import { cn } from '../lib/classnames'
import { formatTime } from '../lib/time'

export function ChatListItem({
  chat,
  active,
  onClick,
}: {
  chat: Chat
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left rounded-2xl px-3 py-3 transition border',
        active ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm' : 'bg-transparent border-transparent hover:bg-white dark:bg-slate-800/70',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {chat.isPinned ? <span title="Pinned">📌</span> : null}
            <div className="font-semibold truncate">{chat.title}</div>
          </div>
          <div className="text-xs text-slate-600 truncate">{chat.lastMessagePreview || 'No messages yet'}</div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{formatTime(chat.lastMessageAt)}</div>
          {chat.unreadCount > 0 ? (
            <div className="rounded-full bg-slate-900 text-white text-[11px] px-2 py-0.5 min-w-[22px] text-center">
              {chat.unreadCount}
            </div>
          ) : null}
        </div>
      </div>
    </button>
  )
}
