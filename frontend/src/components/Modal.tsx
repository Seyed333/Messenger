import React from 'react'
import { cn } from '../lib/classnames'

export function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  className,
}: {
  open: boolean
  title: string
  children: React.ReactNode
  onClose: () => void
  footer?: React.ReactNode
  className?: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className={cn('relative w-[min(520px,92vw)] rounded-2xl bg-white dark:bg-slate-800 shadow-soft border border-slate-100', className)}>
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="font-semibold">{title}</div>
          <button
            className="rounded-xl px-2 py-1 hover:bg-slate-100 dark:bg-slate-900"
            onClick={onClose}
            aria-label="Close"
            title="Close"
          >
            ✕
          </button>
        </div>
        <div className="p-4">{children}</div>
        {footer ? <div className="p-4 border-t border-slate-100">{footer}</div> : null}
      </div>
    </div>
  )
}
