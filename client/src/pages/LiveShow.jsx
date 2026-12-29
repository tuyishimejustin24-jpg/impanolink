import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  Eye,
  Heart,
  LoaderCircle,
  LogIn,
  Mic,
  MicOff,
  Play,
  Radio,
  Send,
  Share2,
  ThumbsUp,
  Video,
  VideoOff,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { API_BASE_URL, apiRequest } from '../api'

const REACTIONS = ['😂', '❤️', '👏', '🔥', '😍', '👍', '🎉', '💯']

function MediaTrackView({ track, muted = false }) {
  const mediaRef = useRef(null)

  useEffect(() => {
    const element = mediaRef.current
    if (!element) return undefined

    track.attach(element)
    return () => track.detach(element)
  }, [track])

  if (track.kind === 'video') {
    return (
      <video
        ref={mediaRef}
        autoPlay
        playsInline
        muted={muted}
        className="h-full w-full object-contain"
      />
    )
  }

  return <audio ref={mediaRef} autoPlay muted={muted} />
}

function formatDate(date) {
  if (!date) return 'Time not set'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

export default function LiveShow() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('show')
  const [sessionUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('impanolink_user') || 'null')
    } catch {
      return null
    }
  })
  const sessionToken = sessionStorage.getItem('impanolink_token')
  const isAuthenticated = Boolean(sessionToken && sessionUser?.id)
  const loginState = {
    from: selectedId
      ? `/live-show?show=${encodeURIComponent(selectedId)}`
      : '/live-show',
  }

  const [shows, setShows] = useState([])
  const [selectedShow, setSelectedShow] = useState(null)
  const [comments, setComments] = useState([])
  const [reactionCounts, setReactionCounts] = useState({})
  const [viewerCount, setViewerCount] = useState(0)
  const [comment, setComment] = useState('')
  const [floatingOverlays, setFloatingOverlays] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)
  const canManageLiveShows = isAuthenticated && isAdmin
  const [loading, setLoading] = useState(true)
  const [busyAction, setBusyAction] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [connected, setConnected] = useState(false)
  const [isHost, setIsHost] = useState(false)
  const [localTracks, setLocalTracks] = useState([])
  const [remoteTracks, setRemoteTracks] = useState([])
  const [microphoneEnabled, setMicrophoneEnabled] = useState(true)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [voted, setVoted] = useState(false)
  const roomRef = useRef(null)
  const socketRef = useRef(null)
  const localTracksRef = useRef([])
  const activeShowIdRef = useRef(null)
  const floatingOverlayIdsRef = useRef(new Set())
  const floatingOverlayTimersRef = useRef(new Map())

  const isOwner = selectedShow?.host?.id === sessionUser?.id
  const shareUrl = selectedShow
    ? `${window.location.origin}/live-show?show=${encodeURIComponent(selectedShow.id)}`
    : ''

  const updateShow = useCallback((show) => {
    setSelectedShow(show)
    setShows((previous) => {
      if (show.status === 'ended') {
        return previous.filter((item) => item.id !== show.id)
      }

      return [
        show,
        ...previous.filter((item) => item.id !== show.id),
      ]
    })
  }, [])

  const disconnectMedia = useCallback(() => {
    const socket = socketRef.current
    if (socket) {
      if (activeShowIdRef.current) {
        socket.emit('live:leave', activeShowIdRef.current)
      }
      socket.disconnect()
      socketRef.current = null
    }

    roomRef.current?.disconnect()
    roomRef.current = null
    localTracksRef.current.forEach((track) => track.stop())
    localTracksRef.current = []
    activeShowIdRef.current = null
    setConnected(false)
    setIsHost(false)
    setLocalTracks([])
    setRemoteTracks([])
    setViewerCount(0)
    setMicrophoneEnabled(true)
    setCameraEnabled(true)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadShowData() {
      setLoading(true)
      setError('')
      setNotice('')

      try {
        const result = await apiRequest('/api/live-shows', { auth: false })
        if (cancelled) return
        setShows(result.shows)

        if (!selectedId) {
          setSelectedShow(null)
          setComments([])
          setReactionCounts({})
          setVoted(false)
          return
        }

        const details = await apiRequest(
          `/api/live-shows/${encodeURIComponent(selectedId)}`,
          { auth: false }
        )
        if (cancelled) return
        setSelectedShow(details.show)
        setReactionCounts(details.reaction_counts || {})

        const commentResult = await apiRequest(
          `/api/live-shows/${encodeURIComponent(selectedId)}/comments`,
          { auth: false }
        )
        if (cancelled) return
        setComments(commentResult.comments)

        if (sessionToken) {
          const voteResult = await apiRequest(
            `/api/live-shows/${encodeURIComponent(selectedId)}/votes/me`
          )
          if (!cancelled) setVoted(voteResult.voted)
        } else {
          setVoted(false)
        }
      } catch (requestError) {
        if (!cancelled) setError(requestError.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadShowData()
    return () => {
      cancelled = true
    }
  }, [selectedId, sessionToken])

  useEffect(() => {
    if (!sessionToken) {
      return undefined
    }

    let cancelled = false
    apiRequest('/api/admin/live-shows/access')
      .then((result) => {
        if (!cancelled) setIsAdmin(result.is_admin)
      })
      .catch((requestError) => {
        if (cancelled) return
        setIsAdmin(false)
        if (requestError.status !== 403 && requestError.status !== 503) {
          setError(requestError.message)
        }
      })

    return () => {
      cancelled = true
    }
  }, [sessionToken])

  useEffect(() => {
    return () => disconnectMedia()
  }, [selectedId, disconnectMedia])

  const showFloatingOverlay = useCallback((item) => {
    if (!item?.id || floatingOverlayIdsRef.current.has(item.id)) return

    floatingOverlayIdsRef.current.add(item.id)
    const overlay = {
      ...item,
      left: 12 + Math.floor(Math.random() * 62),
    }
    setFloatingOverlays((previous) => [...previous.slice(-7), overlay])

    const timer = window.setTimeout(() => {
      floatingOverlayIdsRef.current.delete(item.id)
      floatingOverlayTimersRef.current.delete(item.id)
      setFloatingOverlays((previous) =>
        previous.filter((entry) => entry.id !== item.id)
      )
    }, 3200)
    floatingOverlayTimersRef.current.set(item.id, timer)
  }, [])

  useEffect(() => {
    return () => {
      floatingOverlayTimersRef.current.forEach((timer) => window.clearTimeout(timer))
      floatingOverlayTimersRef.current.clear()
      floatingOverlayIdsRef.current.clear()
    }
  }, [])

  const appendComment = useCallback((newComment) => {
    setComments((previous) => {
      if (previous.some((item) => item.id === newComment.id)) return previous
      return [...previous, newComment].slice(-100)
    })
  }, [])

  const receiveLiveComment = useCallback((newComment) => {
    appendComment(newComment)
    showFloatingOverlay({
      id: `comment-${newComment.id}`,
      kind: 'comment',
      name: newComment.name,
      message: newComment.message,
    })
  }, [appendComment, showFloatingOverlay])

  async function connectToShow(session, showId, host, tracks = []) {
    disconnectMedia()

    const { Room, RoomEvent } = await import('livekit-client')
    const room = new Room({ adaptiveStream: true, dynacast: true })
    roomRef.current = room
    localTracksRef.current = tracks
    activeShowIdRef.current = showId

    room.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
      setRemoteTracks((previous) => {
        if (previous.some((item) => item.track.sid === track.sid)) return previous
        return [
          ...previous,
          { track, identity: participant.identity, name: participant.name },
        ]
      })
    })
    room.on(RoomEvent.TrackUnsubscribed, (track) => {
      setRemoteTracks((previous) =>
        previous.filter((item) => item.track.sid !== track.sid)
      )
    })
    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      setRemoteTracks((previous) =>
        previous.filter((item) => item.identity !== participant.identity)
      )
    })
    room.on(RoomEvent.Disconnected, () => {
      setConnected(false)
      setRemoteTracks([])
      if (roomRef.current !== room) return

      roomRef.current = null
      localTracksRef.current.forEach((track) => track.stop())
      localTracksRef.current = []
      activeShowIdRef.current = null
      setLocalTracks([])
      setIsHost(false)
      setViewerCount(0)
      setMicrophoneEnabled(true)
      setCameraEnabled(true)

      socketRef.current?.disconnect()
      socketRef.current = null
    })

    try {
      await room.connect(session.livekit_url, session.token)
      for (const track of tracks) {
        await room.localParticipant.publishTrack(track)
      }

      setLocalTracks(tracks)
      setIsHost(host)
      setConnected(true)

      const socket = io(API_BASE_URL, {
        auth: { token: session.socket_token },
      })
      socketRef.current = socket
      socket.on('connect', () => {
        socket.emit('live:join', showId, (result) => {
          if (result?.error) {
            setError(result.error)
            return
          }
          setViewerCount(result?.viewer_count || 0)
        })
      })
      socket.on('live:viewers', (update) => {
        if (update.id === showId) setViewerCount(update.count)
      })
      socket.on('live:comment', receiveLiveComment)
      socket.on('live:reaction', (update) => {
        if (update.id === showId && update.reaction) {
          showFloatingOverlay({
            ...update.reaction,
            kind: 'reaction',
          })
        }
      })
      socket.on('live:reactions', (update) => {
        if (update.id === showId) setReactionCounts(update.reaction_counts)
      })
      socket.on('live:vote-count', (update) => {
        if (update.id === showId) {
          setSelectedShow((previous) =>
            previous ? { ...previous, vote_count: update.vote_count } : previous
          )
        }
      })
      socket.on('live:status', (update) => {
        if (update.id !== showId) return
        setSelectedShow((previous) =>
          previous ? { ...previous, ...update } : previous
        )
        setShows((items) =>
          update.status === 'ended'
            ? items.filter((item) => item.id !== showId)
            : items.map((item) =>
                item.id === showId ? { ...item, ...update } : item
              )
        )
        if (update.status === 'ended') disconnectMedia()
      })
      socket.on('connect_error', (socketError) => {
        setError(`Live connection failed: ${socketError.message}`)
      })
    } catch (connectionError) {
      disconnectMedia()
      throw connectionError
    }
  }

  async function startLiveShow() {
    if (!selectedShow) return
    setError('')
    setNotice('')
    setBusyAction('start')

    let tracks = []
    let started = false
    try {
      const { createLocalTracks } = await import('livekit-client')
      tracks = await createLocalTracks({ audio: true, video: true })
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/start`,
        { method: 'POST' }
      )
      started = true
      updateShow(result.show)
      await connectToShow(result, selectedShow.id, true, tracks)
      setNotice('You are live. Share the link to invite viewers.')
    } catch (requestError) {
      tracks.forEach((track) => track.stop())
      localTracksRef.current = []
      if (started) {
        try {
          const result = await apiRequest(
            `/api/live-shows/${encodeURIComponent(selectedShow.id)}/end`,
            { method: 'POST' }
          )
          updateShow(result.show)
        } catch (stopError) {
          console.error('Could not clean up failed live stream:', stopError)
          setError(
            `${requestError.message} The server could not end the stream automatically.`
          )
          setBusyAction('')
          return
        }
      }
      setError(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  async function reconnectAsHost() {
    if (!selectedShow) return
    setError('')
    setBusyAction('reconnect')
    let tracks = []

    try {
      const { createLocalTracks } = await import('livekit-client')
      tracks = await createLocalTracks({ audio: true, video: true })
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/host-token`,
        { method: 'POST' }
      )
      updateShow(result.show)
      await connectToShow(result, selectedShow.id, true, tracks)
    } catch (requestError) {
      tracks.forEach((track) => track.stop())
      localTracksRef.current = []
      setError(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  async function joinShow() {
    if (!selectedShow) return
    setError('')
    setNotice('')
    setBusyAction('join')

    try {
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/watch-token`,
        { method: 'POST', auth: false }
      )
      await connectToShow(result, selectedShow.id, false)
      setNotice(
        selectedShow.status === 'live'
          ? 'You joined the live show.'
          : 'You joined the waiting room.'
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  async function endLiveShow() {
    if (!selectedShow) return
    setError('')
    setBusyAction('end')

    try {
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/end`,
        { method: 'POST' }
      )
      updateShow(result.show)
      disconnectMedia()
      setNotice('The live show has ended.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  async function sendComment(event) {
    event.preventDefault()
    const message = comment.trim()
    if (!message || !selectedShow) return
    setError('')

    try {
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/comments`,
        { method: 'POST', body: { message } }
      )
      appendComment(result.comment)
      showFloatingOverlay({
        id: `comment-${result.comment.id}`,
        kind: 'comment',
        name: result.comment.name,
        message: result.comment.message,
      })
      setComment('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function sendReaction(emoji) {
    if (!selectedShow) return
    setError('')

    try {
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/reactions`,
        { method: 'POST', body: { emoji } }
      )
      setReactionCounts(result.reaction_counts)
      if (result.reaction) {
        showFloatingOverlay({ ...result.reaction, kind: 'reaction' })
      }
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function voteForShow() {
    if (!selectedShow) return
    setError('')

    try {
      const result = await apiRequest(
        `/api/live-shows/${encodeURIComponent(selectedShow.id)}/votes`,
        { method: 'POST' }
      )
      setVoted(true)
      setSelectedShow((previous) =>
        previous ? { ...previous, vote_count: result.vote_count } : previous
      )
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function shareLiveShow() {
    if (!shareUrl) return

    try {
      if (navigator.share) {
        await navigator.share({
          title: selectedShow.title,
          text: 'Join this ImpanoLink live show.',
          url: shareUrl,
        })
        return
      }

      await navigator.clipboard.writeText(shareUrl)
      setNotice('Live show link copied.')
    } catch (shareError) {
      if (shareError.name !== 'AbortError') {
        setError('Could not share the link. Copy it from the box below.')
      }
    }
  }

  async function toggleMicrophone() {
    const track = localTracks.find((item) => item.kind === 'audio')
    if (!track) return

    try {
      if (microphoneEnabled) await track.mute()
      else await track.unmute()
      setMicrophoneEnabled(!microphoneEnabled)
    } catch (trackError) {
      setError(`Could not change microphone: ${trackError.message}`)
    }
  }

  async function toggleCamera() {
    const track = localTracks.find((item) => item.kind === 'video')
    if (!track) return

    try {
      if (cameraEnabled) await track.mute()
      else await track.unmute()
      setCameraEnabled(!cameraEnabled)
    } catch (trackError) {
      setError(`Could not change camera: ${trackError.message}`)
    }
  }

  const selectShow = (show) => {
    setSearchParams({ show: show.id })
    setSelectedShow(show)
  }

  const returnToShowList = () => {
    setSearchParams({})
    setSelectedShow(null)
  }

  const visibleTracks = isHost ? localTracks : remoteTracks.map((item) => item.track)
  const videoTracks = visibleTracks.filter((track) => track.kind === 'video')
  const audioTracks = visibleTracks.filter((track) => track.kind === 'audio')

  return (
    <main className="min-h-[100dvh] overflow-x-hidden bg-[#C9D2FC] px-3 py-5 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
              <Radio size={17} /> ImpanoLink Live
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              Talent, live and together
            </h1>
            <p className="mt-2 max-w-2xl text-slate-700">
              Admin-selected performers can start a live performance and share its public link.
              Anyone with the link can watch; comments and votes need an account.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-white"
          >
            <ArrowLeft size={18} /> Home
          </Link>
          <Link
            to="/admin/live-shows"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white transition hover:bg-orange-600"
          >
            {canManageLiveShows ? 'Manage performers' : 'Admin sign-in'}
          </Link>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
          >
            <AlertCircle className="mt-0.5 shrink-0" size={19} />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError('')}
              className="text-red-700 hover:text-red-900"
            >
              <X size={18} />
            </button>
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-800"
          >
            <Check size={18} />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-6">
            {!selectedShow ? (
              <>
                <div className="rounded-2xl border border-white bg-white p-5 shadow sm:p-7">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">Live shows</h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Open a live show to watch, or choose one below.
                      </p>
                    </div>
                    {canManageLiveShows && (
                      <Link
                        to="/admin/live-shows"
                        className="rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white transition hover:bg-orange-600"
                      >
                        Schedule a performer
                      </Link>
                    )}
                  </div>

                  {loading ? (
                    <div className="flex items-center gap-2 py-8 text-slate-600">
                      <LoaderCircle className="animate-spin" size={19} />
                      Loading live shows…
                    </div>
                  ) : shows.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
                      <Radio className="mx-auto text-orange-500" size={30} />
                      <p className="mt-3 font-semibold">No live shows yet</p>
                      <p className="mt-1 text-sm text-slate-600">
                        The admin will schedule a selected performer here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {shows.map((show) => (
                        <button
                          key={show.id}
                          type="button"
                          onClick={() => selectShow(show)}
                          className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-orange-400"
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                              show.status === 'live'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {show.status === 'live' ? (
                              <Radio size={13} />
                            ) : (
                              <CalendarDays size={13} />
                            )}
                            {show.status === 'live' ? 'LIVE' : 'UPCOMING'}
                          </span>
                          <h3 className="mt-3 font-bold">{show.title}</h3>
                          <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-600">
                            {show.description || 'Live talent performance'}
                          </p>
                          <p className="mt-3 text-xs text-slate-500">
                            Hosted by {show.host.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="overflow-hidden rounded-2xl border border-white bg-white shadow-xl">
                  <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={returnToShowList}
                        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
                      >
                        <ArrowLeft size={16} /> All shows
                      </button>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold sm:text-2xl">
                          {selectedShow.title}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            selectedShow.status === 'live'
                              ? 'bg-red-100 text-red-700'
                              : selectedShow.status === 'ended'
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {selectedShow.status === 'live'
                            ? 'LIVE'
                            : selectedShow.status === 'ended'
                              ? 'ENDED'
                              : 'UPCOMING'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        Hosted by {selectedShow.host.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
                      <Eye size={17} className="text-orange-500" />
                      {viewerCount} watching
                    </div>
                  </div>

                  {selectedShow.description && (
                    <p className="px-5 pb-4 text-sm text-slate-700">
                      {selectedShow.description}
                    </p>
                  )}

                  {!selectedShow.streaming_available &&
                    selectedShow.status !== 'ended' && (
                      <p
                        role="status"
                        className="mx-5 mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
                      >
                        LiveKit Cloud is not configured on the server yet.
                        Show links work, but video starts after the server owner
                        adds the LiveKit URL and API credentials.
                      </p>
                    )}

                  <div className="relative aspect-video min-h-0 overflow-hidden bg-black sm:min-h-64">
                    {videoTracks.length > 0 ? (
                      videoTracks.map((track) => (
                        <div key={track.sid} className="absolute inset-0">
                          <MediaTrackView track={track} muted={isHost} />
                        </div>
                      ))
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                        {selectedShow.status === 'ended' ? (
                          <>
                            <X size={40} className="text-slate-400" />
                            <p className="mt-3 font-semibold">This show has ended</p>
                          </>
                        ) : selectedShow.status === 'scheduled' ? (
                          <>
                            <CalendarDays size={40} className="text-orange-500" />
                            <p className="mt-3 font-semibold">
                              Waiting for the performer
                            </p>
                            <p className="mt-1 text-sm text-slate-300">
                              Join the waiting room; the stream will appear here
                              when the host starts.
                            </p>
                          </>
                        ) : (
                          <>
                            <Radio size={42} className="text-orange-400" />
                            <p className="mt-3 font-semibold">
                              {connected
                                ? 'Waiting for the performer’s video…'
                                : 'Join the live show to watch'}
                            </p>
                          </>
                        )}
                      </div>
                    )}

                    {audioTracks.map((track) => (
                      <MediaTrackView key={track.sid} track={track} muted={isHost} />
                    ))}

                    {connected && (
                      <span className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                        {isHost ? 'You are broadcasting' : 'Connected to live show'}
                      </span>
                    )}
                    <div
                      aria-live="polite"
                      className="pointer-events-none absolute inset-x-0 bottom-0 top-1/4 overflow-hidden"
                    >
                      {floatingOverlays.map((item) => (
                        <div
                          key={item.id}
                          className={`live-float-item absolute bottom-4 animate-float-up ${
                            item.kind === 'reaction'
                              ? 'text-4xl drop-shadow-lg'
                              : 'max-w-[78%] rounded-2xl bg-black/75 px-3 py-2 text-sm text-white shadow-lg'
                          }`}
                          style={{ left: `${item.left}%` }}
                        >
                          {item.kind === 'reaction' ? (
                            <span aria-label={`${item.name} reacted ${item.emoji}`}>
                              {item.emoji}
                            </span>
                          ) : (
                            <span className="break-words">
                              <strong className="text-orange-200">{item.name}: </strong>
                              {item.message}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 p-4">
                    {isOwner && selectedShow.status === 'scheduled' && (
                      <>
                        <button
                          type="button"
                          onClick={startLiveShow}
                          disabled={
                            busyAction === 'start' ||
                            !selectedShow.streaming_available
                          }
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-bold text-white transition hover:bg-red-500 disabled:opacity-60"
                        >
                          {busyAction === 'start' ? (
                            <LoaderCircle size={18} className="animate-spin" />
                          ) : (
                            <Radio size={18} />
                          )}
                          Go live
                        </button>
                        <p className="text-sm text-slate-600">
                          You were selected by the admin. Press “Go live” when you’re ready.
                        </p>
                      </>
                    )}
                    {isOwner && selectedShow.status === 'live' && !connected && (
                      <button
                        type="button"
                        onClick={reconnectAsHost}
                        disabled={
                          busyAction === 'reconnect' ||
                          !selectedShow.streaming_available
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-bold text-white transition hover:bg-red-500 disabled:opacity-60"
                      >
                        {busyAction === 'reconnect' ? (
                          <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                          <Play size={18} />
                        )}
                        Reconnect as host
                      </button>
                    )}
                    {isOwner && selectedShow.status === 'live' && (
                      <button
                        type="button"
                        onClick={endLiveShow}
                        disabled={busyAction === 'end'}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-300 px-4 py-2.5 font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        {busyAction === 'end' ? (
                          <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                          <X size={18} />
                        )}
                        End show
                      </button>
                    )}
                    {!isOwner && selectedShow.status !== 'ended' && !connected && (
                      <button
                        type="button"
                        onClick={joinShow}
                        disabled={
                          busyAction === 'join' ||
                          !selectedShow.streaming_available
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
                      >
                        {busyAction === 'join' ? (
                          <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                          <Play size={18} />
                        )}
                        {selectedShow.status === 'live'
                          ? 'Watch live'
                          : 'Join waiting room'}
                      </button>
                    )}
                    {connected && !isHost && (
                      <button
                        type="button"
                        onClick={disconnectMedia}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Leave show
                      </button>
                    )}
                    {isHost && connected && (
                      <>
                        <button
                          type="button"
                          onClick={toggleMicrophone}
                          aria-label={microphoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
                          className="min-h-11 min-w-11 rounded-xl border border-slate-300 p-2.5 text-slate-700 hover:bg-slate-100"
                        >
                          {microphoneEnabled ? <Mic size={19} /> : <MicOff size={19} />}
                        </button>
                        <button
                          type="button"
                          onClick={toggleCamera}
                          aria-label={cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
                          className="min-h-11 min-w-11 rounded-xl border border-slate-300 p-2.5 text-slate-700 hover:bg-slate-100"
                        >
                          {cameraEnabled ? <Video size={19} /> : <VideoOff size={19} />}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={shareLiveShow}
                      className="ml-auto inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <Share2 size={17} /> Share link
                    </button>
                  </div>
                </div>

                {selectedShow.status === 'live' && (
                  <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
                    <section className="rounded-2xl border border-white bg-white p-5 shadow">
                      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
                        <Heart className="text-pink-500" size={19} />
                        Reactions
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {REACTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            disabled={!isAuthenticated}
                            onClick={() => sendReaction(emoji)}
                            title={
                              isAuthenticated
                                ? `React ${emoji}`
                                : 'Log in to react'
                            }
                            className="min-h-11 min-w-14 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xl transition hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {emoji}
                            {reactionCounts[emoji] > 0 && (
                              <span className="ml-1 text-xs text-slate-700">
                                {reactionCounts[emoji]}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      {!isAuthenticated && (
                        <p className="mt-3 text-sm text-slate-600">
                          <Link
                            to="/login"
                            state={loginState}
                            className="text-orange-700 underline"
                          >
                            Log in
                          </Link>{' '}
                          to send reactions.
                        </p>
                      )}
                    </section>

                    <section className="rounded-2xl border border-white bg-white p-5 shadow">
                      <h3 className="mb-2 flex items-center gap-2 text-lg font-bold">
                        <ThumbsUp className="text-orange-500" size={19} />
                        Support this show
                      </h3>
                      <p className="text-sm text-slate-600">
                        One vote per account. Votes are saved on the server.
                      </p>
                      <p className="mt-4 text-3xl font-black">
                        {selectedShow.vote_count || 0}
                      </p>
                      <p className="mb-4 text-xs uppercase tracking-wide text-slate-500">
                        votes
                      </p>
                      {isAuthenticated ? (
                        <button
                          type="button"
                          onClick={voteForShow}
                          disabled={voted}
                          className="w-full rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                        >
                          {voted ? 'Your vote is counted' : 'Vote for this show'}
                        </button>
                      ) : (
                        <Link
                          to="/login"
                          state={loginState}
                          className="block rounded-xl bg-slate-100 px-4 py-2.5 text-center font-semibold text-slate-800 hover:bg-slate-200"
                        >
                          Log in to vote
                        </Link>
                      )}
                    </section>
                  </div>
                )}

                <section className="rounded-2xl border border-white bg-white p-5 shadow">
                  <h3 className="mb-4 text-lg font-bold">Live comments</h3>
                  <div className="mb-4 max-h-72 space-y-3 overflow-y-auto">
                    {comments.length === 0 ? (
                      <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                        No comments yet.
                      </p>
                    ) : (
                      comments.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-xl bg-slate-100 p-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-bold text-orange-700">
                              {item.name}
                            </p>
                            <time className="text-xs text-slate-500">
                              {formatDate(item.created_at)}
                            </time>
                          </div>
                          <p className="mt-1 break-words text-sm text-slate-800">
                            {item.message}
                          </p>
                        </article>
                      ))
                    )}
                  </div>
                  {selectedShow.status !== 'live' ? (
                    <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                      {selectedShow.status === 'scheduled'
                        ? 'Comments will be available when the host starts the live show.'
                        : 'Comments are closed because this live show has ended.'}
                    </p>
                  ) : isAuthenticated ? (
                    <form onSubmit={sendComment} className="flex gap-2">
                      <input
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        maxLength={500}
                        placeholder="Write a respectful comment…"
                        className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-orange-500 sm:text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!comment.trim()}
                        aria-label="Send comment"
                        className="min-h-11 min-w-11 rounded-xl bg-[#FF763E] px-4 text-white disabled:opacity-50"
                      >
                        <Send size={18} />
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-slate-600">
                      <Link
                        to="/login"
                        state={loginState}
                        className="text-orange-700 underline"
                      >
                        Log in
                      </Link>{' '}
                      to comment.
                    </p>
                  )}
                </section>
              </>
            )}
          </section>

          <aside className="space-y-5">
            {selectedShow ? (
              <>
                <section className="rounded-2xl border border-white bg-white p-5 shadow">
                  <h3 className="mb-3 font-bold">Share this show</h3>
                  <p className="mb-3 text-sm text-slate-600">
                    Anyone with this link can watch. Viewers need an account to
                    comment, react, or vote.
                  </p>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      aria-label="Live show link"
                      value={shareUrl}
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-xs text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(shareUrl)
                          setNotice('Live show link copied.')
                        } catch (copyError) {
                          setError(
                            `Could not copy the link: ${copyError.message}`
                          )
                        }
                      }}
                      aria-label="Copy live show link"
                      className="rounded-lg border border-slate-300 px-3 text-slate-700 hover:bg-slate-100"
                    >
                      <Copy size={17} />
                    </button>
                  </div>
                </section>
                <section className="rounded-2xl border border-white bg-white p-5 shadow">
                  <h3 className="mb-3 flex items-center gap-2 font-bold">
                    <CalendarDays size={18} className="text-orange-500" />
                    Show details
                  </h3>
                  <p className="text-sm text-slate-600">
                    {selectedShow.status === 'live'
                      ? `Started ${formatDate(selectedShow.started_at)}`
                      : selectedShow.status === 'ended'
                        ? `Ended ${formatDate(selectedShow.ended_at)}`
                        : `Created ${formatDate(selectedShow.created_at)}`}
                  </p>
                  <p className="mt-3 text-sm text-slate-600">
                    {selectedShow.status === 'scheduled'
                      ? 'This show is waiting for its host.'
                      : selectedShow.status === 'live'
                        ? 'The broadcast is active now.'
                        : 'This broadcast has finished.'}
                  </p>
                </section>
              </>
            ) : (
              <section className="rounded-2xl border border-white bg-white p-5 shadow">
                <h3 className="mb-2 font-bold">Join a live talent show</h3>
                <p className="mb-4 text-sm text-slate-600">
                  An ImpanoLink admin schedules the selected performers here.
                  Their shows will appear in the list for everyone to watch.
                </p>
                {canManageLiveShows ? (
                  <Link
                    to="/admin/live-shows"
                    className="inline-flex w-full justify-center rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white hover:bg-orange-600"
                  >
                    Manage performers
                  </Link>
                ) : !isAuthenticated ? (
                  <Link
                    to="/login"
                    state={loginState}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-4 py-2.5 font-bold text-white hover:bg-orange-600"
                  >
                    <LogIn size={18} /> Log in to participate
                  </Link>
                ) : (
                  <p className="text-sm text-slate-600">
                    A performer will see their show here after the admin selects them.
                  </p>
                )}
              </section>
            )}

            <section className="rounded-2xl border border-white bg-white p-5 shadow">
              <h3 className="mb-2 font-bold">Community guidelines</h3>
              <p className="text-sm leading-6 text-slate-600">
                Be respectful. Do not share private information or harmful
                content. Comments and reactions are tied to your ImpanoLink
                account.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
