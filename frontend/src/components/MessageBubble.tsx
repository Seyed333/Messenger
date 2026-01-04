import React from 'react'
import type { Attachment, Message, User } from '../types'
import { cn } from '../lib/classnames'
import { formatTime } from '../lib/time'

function AttachmentView({ a }: { a: Attachment }) {
  if (a.kind === 'image') {
    return <img src={a.url} alt={a.name} className="max-w-[260px] rounded-xl border border-white/40" />
  }
  if (a.kind === 'video') {
    return (
      <video controls className="max-w-[280px] rounded-xl border border-white/40">
        <source src={a.url} type={a.mime} />
      </video>
    )
  }
  if (a.kind === 'audio') {
    return (
      <audio controls className="w-[280px]">
        <source src={a.url} type={a.mime} />
      </audio>
    )
  }
  return (
    <a
      href={a.url}
      download={a.name}
      className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-800/60 px-3 py-2 text-sm hover:bg-white dark:bg-slate-800/80"
    >
      <span className="text-lg">📎</span>
      <span className="truncate max-w-[220px]">{a.name}</span>
      <span className="text-xs opacity-70">{Math.round(a.size / 1024)} KB</span>
    </a>
  )
}

export function MessageBubble({
  msg,
  isMe,
  sender,
}: {
  msg: Message
  isMe: boolean
  sender?: User
}) {
  return (
    <div className={cn('flex w-full', isMe ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[min(640px,90%)] rounded-2xl px-3 py-2 shadow-sm',
          isMe ? 'bg-slate-900 text-white rounded-br-md' : 'bg-white dark:bg-slate-800 border border-slate-100 rounded-bl-md',
        )}
      >
        {!isMe && sender ? (
          <div className="text-xs font-semibold text-slate-600 mb-1">{sender.displayName}</div>
        ) : null}

        {msg.text ? <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div> : null}

        {msg.attachments?.length ? (
          <div className="mt-2 flex flex-col gap-2">
            {msg.attachments.map((a) => (
              <AttachmentView key={a.id} a={a} />
            ))}
          </div>
        ) : null}

        <div className={cn('mt-1 flex items-center justify-end gap-2 text-[11px]', isMe ? 'text-white/70' : 'text-slate-500 dark:text-slate-400')}>
          <span>{formatTime(msg.createdAt)}</span>
          {isMe ? (
            <span title={msg.status}>
              {msg.status === 'sent' ? '✓' : msg.status === 'delivered' ? '✓✓' : '✓✓'}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
