import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, CalendarDays, LoaderCircle, Mail, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api'

export default function AdminLiveShows() {
  const [talents, setTalents] = useState([])
  const [shows, setShows] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    host_id: '',
  })
  const [loading, setLoading] = useState(true)
  const [accessStatus, setAccessStatus] = useState('checking')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeIsWarning, setNoticeIsWarning] = useState(false)

  async function requestAdminData() {
    await apiRequest('/api/admin/live-shows/access')
    const [talentResult, showResult] = await Promise.all([
      apiRequest('/api/admin/live-shows/talents'),
      apiRequest('/api/admin/live-shows'),
    ])
    return { talents: talentResult.talents, shows: showResult.shows }
  }

  function handleAccessError(requestError) {
    if (requestError.status === 401) {
      setAccessStatus('login')
    } else if (requestError.status === 403) {
      setAccessStatus('denied')
    } else {
      setAccessStatus('error')
    }
    setError(requestError.message)
  }

  async function loadAdminData() {
    setLoading(true)
    setError('')
    try {
      const result = await requestAdminData()
      setAccessStatus('allowed')
      setTalents(result.talents)
      setShows(result.shows)
    } catch (requestError) {
      handleAccessError(requestError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    requestAdminData()
      .then((result) => {
        if (cancelled) return
        setAccessStatus('allowed')
        setTalents(result.talents)
        setShows(result.shows)
      })
      .catch((requestError) => {
        if (!cancelled) handleAccessError(requestError)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function scheduleShow(event) {
    event.preventDefault()
    setBusy('schedule')
    setError('')
    setNotice('')
    setNoticeIsWarning(false)

    try {
      const result = await apiRequest('/api/admin/live-shows', {
        method: 'POST',
        body: {
          title: form.title,
          description: form.description,
          host_id: form.host_id,
        },
      })
      setShows((previous) => [result.show, ...previous])
      setForm({ title: '', description: '', host_id: '' })
      setNoticeIsWarning(result.notification_sent === false)
      setNotice(
        result.notification_sent === false
          ? 'The performer was scheduled, but their notification could not be saved. Please contact them directly.'
          : 'The performer was scheduled for the Live Show.'
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy('')
    }
  }

  async function cancelShow(showId) {
    setBusy(showId)
    setError('')
    setNotice('')
    setNoticeIsWarning(false)

    try {
      await apiRequest(`/api/admin/live-shows/${encodeURIComponent(showId)}`, {
        method: 'DELETE',
      })
      setShows((previous) => previous.filter((show) => show.id !== showId))
      setNotice('The scheduled show was canceled.')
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
            <h1 className="mt-2 text-3xl font-black">Live Show Performers</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/contact-messages"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700"
            >
              <Mail size={18} /> Contact messages
            </Link>
            <Link
              to="/live-show"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700"
            >
              <ArrowLeft size={18} /> Open Live Show
            </Link>
          </div>
        </header>

        {accessStatus === 'allowed' && error && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
            <AlertCircle className="mt-0.5 shrink-0" size={19} />
            <span>{error}</span>
          </div>
        )}
        {accessStatus === 'allowed' && notice && (
          <div
            role="status"
            className={`mb-5 rounded-xl border p-4 ${
              noticeIsWarning
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {notice}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 rounded-2xl bg-white p-8 text-slate-600">
            <LoaderCircle className="animate-spin" size={20} /> Loading performer list…
          </div>
        ) : accessStatus === 'login' ? (
          <section className="rounded-2xl border border-white bg-white p-7 shadow">
            <h2 className="text-xl font-bold">Admin sign-in required</h2>
            <p className="mt-2 text-slate-600">
              Sign in with the administrator account to manage Live Shows.
            </p>
            <Link
              to="/login"
              state={{ from: '/admin/live-shows' }}
              className="mt-5 inline-flex rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-white"
            >
              Sign in
            </Link>
          </section>
        ) : accessStatus === 'denied' ? (
          <section className="rounded-2xl border border-white bg-white p-7 shadow">
            <h2 className="text-xl font-bold">Administrator access only</h2>
            <p className="mt-2 text-slate-600">
              This page is reserved for the configured ImpanoLink administrator.
            </p>
          </section>
        ) : accessStatus === 'error' ? (
          <section className="rounded-2xl border border-white bg-white p-7 shadow">
            <p role="alert" className="text-red-800">{error}</p>
            <button
              type="button"
              onClick={loadAdminData}
              className="mt-5 rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-white"
            >
              Try again
            </button>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
            <section className="rounded-2xl border border-white bg-white p-5 shadow">
              <h2 className="text-xl font-bold">Schedule a performer</h2>
              <form className="mt-5 space-y-4" onSubmit={scheduleShow}>
                <div>
                  <label htmlFor="host_id" className="mb-1 block text-sm font-semibold">
                    Performer
                  </label>
                  <select
                    id="host_id"
                    value={form.host_id}
                    onChange={(event) =>
                      setForm((previous) => ({ ...previous, host_id: event.target.value }))
                    }
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-orange-500"
                  >
                    <option value="">Choose a talent</option>
                    {talents.map((talent) => (
                      <option key={talent.id} value={talent.id}>
                        {talent.name}{talent.talent ? ` — ${talent.talent}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="show_title" className="mb-1 block text-sm font-semibold">
                    Show title
                  </label>
                  <input
                    id="show_title"
                    value={form.title}
                    onChange={(event) =>
                      setForm((previous) => ({ ...previous, title: event.target.value }))
                    }
                    required
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-orange-500"
                    placeholder="Live talent performance"
                  />
                </div>
                <div>
                  <label htmlFor="show_description" className="mb-1 block text-sm font-semibold">
                    Description
                  </label>
                  <textarea
                    id="show_description"
                    value={form.description}
                    onChange={(event) =>
                      setForm((previous) => ({ ...previous, description: event.target.value }))
                    }
                    maxLength={1000}
                    rows={4}
                    className="w-full resize-y rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-orange-500"
                    placeholder="What will the performer present?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy === 'schedule' || talents.length === 0}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-4 py-3 font-bold text-white disabled:opacity-60"
                >
                  {busy === 'schedule' ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : (
                    <CalendarDays size={18} />
                  )}
                  Schedule Live Show
                </button>
              </form>
            </section>

            <section className="rounded-2xl border border-white bg-white p-5 shadow">
              <h2 className="text-xl font-bold">Scheduled and recent shows</h2>
              {shows.length === 0 ? (
                <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
                  No live shows have been scheduled.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {shows.map((show) => (
                    <article
                      key={show.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold">{show.title}</h3>
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold uppercase text-slate-600">
                            {show.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                          Performer: {show.host?.name || 'Unknown'}
                        </p>
                        {show.description && (
                          <p className="mt-2 max-w-xl text-sm text-slate-700">
                            {show.description}
                          </p>
                        )}
                      </div>
                      {show.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => cancelShow(show.id)}
                          disabled={busy === show.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          {busy === show.id ? (
                            <LoaderCircle className="animate-spin" size={16} />
                          ) : (
                            <Trash2 size={16} />
                          )}
                          Cancel
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
