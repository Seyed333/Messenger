import React from 'react'
import { cn } from '../lib/classnames'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-slate-200',
        className,
      )}
      {...props}
    />
  )
}
