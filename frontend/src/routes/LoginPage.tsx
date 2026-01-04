import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useSession } from '../store/useSession'
import { api } from '../api'

export default function LoginPage() {
  const nav = useNavigate()
  const { login } = useSession()
  const [name, setName] = useState('')

  async function submit() {
    try {
          await login(name)
          nav('/app')
    }
    catch (err) {
      console.error(err)
      alert('Login failed')
    }
    
  }

  return (
    <div className="min-h-screen grid place-items-center p-6">
      <div className="w-[min(560px,94vw)] rounded-3xl bg-white dark:bg-slate-800 border border-slate-100 shadow-soft overflow-hidden">
        <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-700 text-white">
          <div className="text-2xl font-semibold">Messenger UI (Telegram-style)</div>
          <div className="text-white/80 mt-1">
            Frontend-only demo in React + TypeScript. Backend endpoints are ready under <span className="font-semibold">/api</span>.
          </div>
        </div>

        <div className="p-6">
          <div className="text-sm text-slate-700">
            Enter a display name to start (mock auth). Later this will call your .NET authentication API.
          </div>

          <div className="mt-4 flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name (e.g. John)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submit()
              }}
            />
            <Button onClick={() => void submit()}>Continue</Button>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 p-4">
            <div className="font-semibold">What’s included</div>
            <ul className="mt-2 text-sm text-slate-700 list-disc pl-5 space-y-1">
              <li>Private chats layout (left chat list, right conversation)</li>
              <li>Send & receive text messages</li>
              <li>Attach images / video / audio / files (mock mode stores as data URLs)</li>
              <li>Clean API layer that can switch from mock to HTTP</li>
            </ul>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              You can switch to HTTP mode by setting <span className="font-mono">VITE_API_MODE=http</span> in a <span className="font-mono">.env</span> file.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
