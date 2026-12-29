import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, Inbox, LoaderCircle, Mail, MailCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api'

export default function AdminContactMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [accessStatus, setAccessStatus] = useState('checking')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    apiRequest('/api/admin/contact-messages')
      .then(result => {
        if (cancelled) return
        setMessages(result.messages || [])
        setAccessStatus('allowed')
      })
      .catch(requestError => {
        if (cancelled) return
        setError(requestError.message)
        setAccessStatus(
          requestError.status === 401
            ? 'login'
            : requestError.status === 403
              ? 'denied'
              : 'error'
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function loadMessages() {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest('/api/admin/contact-messages')
      setMessages(result.messages || [])
      setAccessStatus('allowed')
    } catch (requestError) {
      setError(requestError.message)
      setAccessStatus(
        requestError.status === 401
          ? 'login'
          : requestError.status === 403
            ? 'denied'
            : 'error'
      )
    } finally {
      setLoading(false)
    }
  }

  async function markAsRead(messageId) {
    setBusy(messageId)
    setError('')
    try {
      await apiRequest(`/api/admin/contact-messages/${encodeURIComponent(messageId)}/read`, {
        method: 'PATCH',
      })
      setMessages(previous =>
        previous.map(message =>
          message.id === messageId ? { ...message, read: true } : message
        )
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <main className="min-h-[80vh] bg-[#C9D2FC] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
              ImpanoLink Admin
            </p>
            <h1 className="mt-2 flex items-center gap-2 text-3xl font-black">
              <Inbox size={28} /> Contact Messages
            </h1>
          </div>
          <Link
            to="/admin/live-shows"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700"
          >
            <ArrowLeft size={18} /> Admin dashboard
          </Link>
        </header>

        {error && accessStatus === 'allowed' && (
          <div role="alert" className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 rounded-2xl bg-white p-8 text-slate-600">
            <LoaderCircle className="animate-spin" size={20} /> Loading messages…
          </div>
        ) : accessStatus === 'login' ? (
          <section className="rounded-2xl bg-white p-7 shadow">
            <h2 className="text-xl font-bold">Admin sign-in required</h2>
            <p className="mt-2 text-slate-600">
              Sign in with the configured administrator account to read messages.
            </p>
            <Link
              to="/login"
              state={{ from: '/admin/contact-messages' }}
              className="mt-5 inline-flex rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-white"
            >
              Sign in
            </Link>
          </section>
        ) : accessStatus === 'denied' ? (
          <section className="rounded-2xl bg-white p-7 shadow">
            <h2 className="text-xl font-bold">Administrator access only</h2>
            <p className="mt-2 text-slate-600">
              Only the configured ImpanoLink administrator can read contact messages.
            </p>
          </section>
        ) : accessStatus === 'error' ? (
          <section className="rounded-2xl bg-white p-7 shadow">
            <p role="alert" className="text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true)
                setError('')
                loadMessages()
              }}
              className="mt-5 rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-white"
            >
              Try again
            </button>
          </section>
        ) : messages.length === 0 ? (
          <section className="rounded-2xl bg-white p-8 text-center shadow">
            <MailCheck className="mx-auto text-emerald-600" size={36} />
            <p className="mt-3 text-slate-600">There are no contact messages yet.</p>
          </section>
        ) : (
          <section className="space-y-4">
            {messages.map(message => (
              <article
                key={message.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${
                  message.read ? 'border-slate-200' : 'border-orange-300'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{message.name}</h2>
                      {!message.read && (
                        <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-800">
                          New
                        </span>
                      )}
                    </div>
                    <a
                      className="mt-1 inline-flex items-center gap-1 text-sm text-blue-700 underline"
                      href={`mailto:${message.email}?subject=${encodeURIComponent('Re: ImpanoLink contact message')}`}
                    >
                      <Mail size={15} /> {message.email}
                    </a>
                    <p className="mt-4 whitespace-pre-wrap break-words text-slate-700">
                      {message.message}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      {new Date(message.created_at).toLocaleString()}
                      {message.email_sent
                        ? ' · Email notification sent'
                        : ' · Email notification unavailable'}
                    </p>
                  </div>
                  {!message.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(message.id)}
                      disabled={busy === message.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
                    >
                      {busy === message.id ? (
                        <LoaderCircle className="animate-spin" size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      Mark read
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
