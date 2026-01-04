import React, { useMemo, useRef, useState } from 'react'
import type { Attachment } from '../types'
import { Button } from './Button'
import { Textarea } from './Textarea'
import { attachmentFromFile } from '../api/mockDb'
import { getApiMode } from '../api/api'

function prettyBytes(n: number): string {
  const kb = n / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

export function Composer({
  onSend,
}: {
  onSend: (text: string, attachments?: Attachment[]) => Promise<void>
}) {
  const [text, setText] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [sending, setSending] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const apiMode = getApiMode()
  const canAttach = apiMode === 'mock' // in http mode, your backend will handle uploads (we still show UI, but reading local file to dataURL isn't ideal)

  const help = useMemo(() => {
    if (apiMode === 'http') {
      return 'HTTP mode: this UI expects your backend to accept attachments in POST /api/chats/{id}/messages. For now, switch to mock mode for local attachments.'
    }
    return null
  }, [apiMode])

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const items: Attachment[] = []
    for (const f of Array.from(files)) {
      // In mock mode we store dataURLs in localStorage
      items.push(await attachmentFromFile(f))
    }
    setAttachments((a) => [...a, ...items])
  }

  async function send() {
    if ((!text.trim() && attachments.length === 0) || sending) return
    setSending(true)
    try {
      await onSend(text.trim(), attachments)
      setText('')
      setAttachments([])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
      {help ? <div className="mb-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">{help}</div> : null}
      <div className="flex gap-2 items-end">
        <div className="flex-1 surface">
          <Textarea
            rows={1}
            value={text}
            placeholder="Write a message…"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void send()
              }
            }}
          />
          {attachments.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {attachments.map((a) => (
                <div key={a.id} className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 dark:border-slate-700 px-3 py-2">
                  <span>{a.kind === 'image' ? '🖼️' : a.kind === 'video' ? '🎬' : a.kind === 'audio' ? '🎵' : '📎'}</span>
                  <div className="max-w-[220px] truncate text-sm">{a.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{prettyBytes(a.size)}</div>
                  <button
                    className="ml-1 rounded-lg px-2 py-1 hover:bg-slate-100 dark:bg-slate-900"
                    onClick={() => setAttachments((xs) => xs.filter((x) => x.id !== a.id))}
                    aria-label="Remove attachment"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => void addFiles(e.target.files)}
          />
          <Button
            variant="ghost"
            onClick={() => fileRef.current?.click()}
            disabled={!canAttach}
            title={canAttach ? 'Attach files' : 'Attachments enabled in mock mode'}
          >
            📎
          </Button>
          <Button onClick={() => void send()} disabled={sending || (!text.trim() && attachments.length === 0)}>
            {sending ? 'Sending…' : 'Send'}
          </Button>
        </div>
      </div>
      <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
        Tip: Press <span className="font-semibold">Enter</span> to send, <span className="font-semibold">Shift+Enter</span> for new line.
      </div>
    </div>
  )
}
