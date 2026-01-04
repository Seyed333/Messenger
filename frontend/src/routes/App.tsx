import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from '../store/useSession'
import LoginPage from './LoginPage'
import MessengerPage from './MessengerPage'
import { chatHub } from '../realtime/chatHub'

export default function App() {
  const { session, bootstrap, isLoading } = useSession()

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  useEffect(() => {
    if (!session?.user) return
    chatHub
      .start()
      .then(() => console.log('SignalR connected'))
      .catch(err => console.error('SignalR error', err))

    return () => {
    chatHub.stop()
  }
    }, [session?.user])

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 shadow-soft px-5 py-4">
          <div className="font-semibold">Loading…</div>
          <div className="text-sm text-slate-600">Preparing the demo session.</div>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/app" replace /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={session ? <MessengerPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
